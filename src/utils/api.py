import gzip
import hashlib
import os
import shutil
import threading
from pathlib import Path
from typing import Iterator, List, Optional, Tuple

import requests
from loguru import logger

from utils.download import download
from utils.helpers import get_folder

APP_DATA_PATH = str(Path(get_folder()) / "packs")
PRIMARY_URL = "https://lsslauncher.xyz"
FALLBACK_URL = "https://ru.lsslauncher.xyz"
URL = PRIMARY_URL

PACK_PRIMARY_HOST = "pack.lsslauncher.xyz"
PACK_FALLBACK_HOST = "pack.ru.lsslauncher.xyz"

NO_INTERNET_MESSAGE = (
    "Нет подключения к интернету или сервер недоступен. "
    "Проверьте соединение или включите VPN."
)


class API:
    def __init__(self, token: Optional[str] = None):
        self.token = token
        self.base_url = URL
        self.last_network_error = False
        logger.info("API instance created")

    def _current_base_url(self) -> str:
        # Preserve test monkeypatching of utils.api.URL.
        if URL != PRIMARY_URL:
            return URL
        return self.base_url

    def _request(self, method: str, path: str, **kwargs) -> requests.Response:
        base = self._current_base_url().rstrip("/")
        try:
            response = requests.request(method, f"{base}{path}", **kwargs)
            if (
                URL == PRIMARY_URL
                and base != FALLBACK_URL
                and response.status_code in (502, 503, 504, 520, 521, 522, 523, 524, 525, 526)
            ):
                logger.warning(
                    f"Primary API returned {response.status_code}, switching to fallback {FALLBACK_URL}"
                )
                self.base_url = FALLBACK_URL
                response = requests.request(method, f"{FALLBACK_URL}{path}", **kwargs)
            self.last_network_error = False
            return response
        except requests.RequestException as e:
            if URL == PRIMARY_URL and base != FALLBACK_URL:
                logger.warning(
                    f"Primary API request failed ({e}), switching to fallback {FALLBACK_URL}"
                )
                self.base_url = FALLBACK_URL
                try:
                    response = requests.request(method, f"{FALLBACK_URL}{path}", **kwargs)
                    self.last_network_error = False
                    return response
                except requests.RequestException as fallback_err:
                    self.last_network_error = True
                    raise fallback_err
            self.last_network_error = True
            raise

    @staticmethod
    def _to_ru_download_url(url: str) -> Optional[str]:
        if not isinstance(url, str):
            return None
        if PACK_PRIMARY_HOST in url:
            return url.replace(PACK_PRIMARY_HOST, PACK_FALLBACK_HOST, 1)
        if "lsslauncher.xyz" in url and FALLBACK_URL not in url and PACK_FALLBACK_HOST not in url:
            return url.replace("https://lsslauncher.xyz", FALLBACK_URL, 1)
        return None

    @staticmethod
    def _safe_json(response: requests.Response, default):
        try:
            return response.json()
        except ValueError:
            return default

    def get_token(self, login: str, password: str, hwid: str) -> int:
        """Sets the authorization token for the API class instance based on the server response using login and password. Return status code"""
        logger.info(f"Requesting token for user '{login}' with HWID '{hwid}'")

        headers = {
            "accept": "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
        }

        data = {
            "username": login,
            "password": password,
            "hwid": hwid,
        }

        try:
            response = self._request(
                "POST", "/auth/token", headers=headers, data=data, timeout=10
            )
            logger.info(f"Token request returned status code {response.status_code}")
            response_json = self._safe_json(response, {})
            if response.status_code == 200 and "access_token" in response_json:
                self.token = f"{response_json['token_type'].capitalize()} {response_json['access_token']}"
                logger.success("Token successfully obtained")
                return 200
        except requests.RequestException as e:
            logger.error(f"Token request failed: {e}")
            return 0

        if response_json.get("detail") == "Incorrect username or password":
            return 401
        elif response_json.get("detail", "") == "Invalid HWID":
            return 409
        return response.status_code

    def get_me(self, hwid: str) -> Tuple[int, dict]:
        """Retrieves user information and returns a tuple containing the status code and the JSON response."""
        logger.info(f"Fetching user info for HWID '{hwid}'")
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
            "x-hwid": f"{hwid}",
        }

        try:
            response = self._request("GET", "/users/me", headers=headers, timeout=15)
            logger.info(
                f"User info request returned status code {response.status_code}"
            )
            return response.status_code, self._safe_json(response, {})
        except requests.RequestException as e:
            logger.error(f"Failed to fetch user info: {e}")
            return 0, {}

    def get_files(self, skip, limit) -> Tuple[int, List[dict]]:
        logger.info(f"Fetching files list with skip={skip} and limit={limit}")
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }

        param = {
            "skip": skip,
            "limit": limit,
        }

        try:
            response = self._request(
                "GET", "/files/", headers=headers, params=param, timeout=15
            )
            logger.info(
                f"Files list request returned status code {response.status_code}"
            )
            return response.status_code, self._safe_json(response, [])
        except requests.RequestException as e:
            logger.error(f"Failed to fetch files list: {e}")
            return 0, []

    def get_file(self, id_file: int) -> Tuple[int, dict]:
        logger.info(f"Fetching file info for file ID {id_file}")
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }

        try:
            response = self._request(
                "GET", f"/files/{id_file}", headers=headers, timeout=15
            )
            logger.info(
                f"File info request returned status code {response.status_code}"
            )
            return response.status_code, self._safe_json(response, {})
        except requests.RequestException as e:
            logger.error(f"Failed to fetch file info: {e}")
            return 0, {}

    def download_file(
        self, url, name, hash_file, stop_event: threading.Event | None = None
    ) -> Iterator[float]:
        logger.info(f"Starting download for file '{name}'")

        os.makedirs(APP_DATA_PATH, exist_ok=True)
        local_filename = Path(APP_DATA_PATH) / name
        gz_path = Path(f"{local_filename}.gz")

        # Check local file
        if os.path.isfile(local_filename):
            if hash_file:
                logger.info(f"Checking hash for existing file '{local_filename}'")
                md5_local = hashlib.md5(usedforsecurity=False)
                with open(local_filename, "rb") as f:
                    for chunk in iter(lambda: f.read(8192), b""):
                        md5_local.update(chunk)
                md5_local_hex = md5_local.hexdigest()
                if md5_local_hex == hash_file:
                    logger.info("Local file hash matches, skipping download")
                    return
                else:
                    logger.warning("Local file hash does not match, re-downloading")
            else:
                logger.info("Local file exists, skipping download")
                return

        # Если уже есть старый .gz от прошлой попытки — лучше убрать
        if gz_path.exists():
            try:
                gz_path.unlink()
            except Exception as e:
                logger.warning(f"Could not remove stale gz '{gz_path}': {e}")

        # Пробуем основной URL, при сетевой ошибке — fallback на ru-зеркало
        try:
            for i in download(url, str(gz_path), stop_event=stop_event):
                if stop_event and stop_event.is_set():
                    try:
                        if gz_path.exists():
                            gz_path.unlink()
                    except Exception as e:
                        logger.warning(f"Could not remove partial gz '{gz_path}': {e}")
                    return
                yield i
        except Exception as primary_err:
            if stop_event and stop_event.is_set():
                return
            ru_url = self._to_ru_download_url(url)
            if not ru_url:
                raise
            logger.warning(
                f"Download from primary URL failed ({primary_err}), trying RU fallback: {ru_url}"
            )
            if gz_path.exists():
                try:
                    gz_path.unlink()
                except Exception:
                    pass
            for i in download(ru_url, str(gz_path), stop_event=stop_event):
                if stop_event and stop_event.is_set():
                    try:
                        if gz_path.exists():
                            gz_path.unlink()
                    except Exception as e:
                        logger.warning(f"Could not remove partial gz '{gz_path}': {e}")
                    return
                yield i

        # на всякий случай — если отменили между окончанием и распаковкой
        if stop_event and stop_event.is_set():
            try:
                if gz_path.exists():
                    gz_path.unlink()
            except Exception as e:
                logger.warning(f"Could not remove partial gz '{gz_path}': {e}")
            return

        logger.info(f"Extracting downloaded gzip file '{gz_path}'")

        try:
            with gzip.open(gz_path, "rb") as f_in:
                with open(local_filename, "wb") as f_out:
                    # Можно добавить проверку отмены во время распаковки (редко нужно, но приятно)
                    while True:
                        if stop_event and stop_event.is_set():
                            raise RuntimeError("cancelled")
                        chunk = f_in.read(1024 * 1024)
                        if not chunk:
                            break
                        f_out.write(chunk)

            gz_path.unlink(missing_ok=True)
            logger.success(f"File '{name}' downloaded and extracted successfully")

        except Exception as e:
            # если отменили или распаковка упала — чистим хвосты
            logger.warning(f"Extract failed for '{gz_path}': {e}")
            try:
                if local_filename.exists():
                    local_filename.unlink()
            except Exception:
                pass
            try:
                if gz_path.exists():
                    gz_path.unlink()
            except Exception:
                pass
            # пробрасывать ошибку или просто return — как тебе нужно
            return

    def merge_pack(self, s3_key_main: str, s3_key_second: str):
        logger.info(f"Add task merge {s3_key_main} {s3_key_second}")
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        data = {"first_key": s3_key_main, "second_key": s3_key_second}
        try:
            response = self._request(
                "POST", "/files/merge", headers=headers, json=data, timeout=15
            )
            payload = self._safe_json(response, {})
            logger.info(
                f"Task merge added returned status code {response.status_code} with task_id {payload}"
            )
            return response.status_code, payload.get("id", "")
        except requests.RequestException as e:
            logger.error(f"Failed to add task: {e}")
            return 0, ""

    def get_task_status(self, task_id) -> Tuple[int, dict]:
        logger.info(f"Getting status task {task_id}")
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        try:
            response = self._request("GET", f"/task/{task_id}", headers=headers, timeout=15)
            return response.status_code, self._safe_json(response, {})
        except Exception as e:
            logger.error(f" Failed to get task {e}")
            return 0, {}
