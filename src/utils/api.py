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
URL = "https://lsslauncher.xyz"


class API:
    def __init__(self, token: Optional[str] = None):
        self.token = token
        logger.info("API instance created")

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
            response = requests.post(
                f"{URL}/auth/token", headers=headers, data=data, timeout=10
            )
            logger.info(f"Token request returned status code {response.status_code}")
            response_json = response.json()
            if response.status_code == 200:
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
            response = requests.get(f"{URL}/users/me", headers=headers, timeout=15)
            logger.info(
                f"User info request returned status code {response.status_code}"
            )
            return response.status_code, response.json()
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
            response = requests.get(
                f"{URL}/files/", headers=headers, params=param, timeout=15
            )
            logger.info(
                f"Files list request returned status code {response.status_code}"
            )
            return response.status_code, response.json()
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
            response = requests.get(
                f"{URL}/files/{id_file}", headers=headers, timeout=15
            )
            logger.info(
                f"File info request returned status code {response.status_code}"
            )
            return response.status_code, response.json()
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

        # ✅ ВАЖНО: передаём stop_event внутрь download()
        for i in download(url, str(gz_path), stop_event=stop_event):
            if stop_event and stop_event.is_set():
                # cleanup partial gz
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
            response = requests.post(
                f"{URL}/files/merge", headers=headers, json=data, timeout=15
            )
            logger.info(
                f"Task merge added returned status code {response.status_code} with task_id {response.json()}"
            )
            return response.status_code, response.json()["id"]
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
            response = requests.get(f"{URL}/task/{task_id}", headers=headers, timeout=15)
            return response.status_code, response.json()
        except Exception as e:
            logger.error(f" Failed to get task {e}")
            return 0, {}

    def get_custom_mods(
        self, category: Optional[str] = None, skip: int = 0, limit: int = 200
    ) -> Tuple[int, List[dict]]:
        if not self.token:
            return 401, []
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        params: dict = {"skip": skip, "limit": limit}
        if category:
            params["category"] = category
        try:
            response = requests.get(
                f"{URL}/mods/", headers=headers, params=params, timeout=20
            )
            if response.status_code == 200:
                data = response.json()
                return 200, data if isinstance(data, list) else []
            return response.status_code, []
        except requests.RequestException as e:
            logger.error(f"Failed to fetch custom mods: {e}")
            return 0, []

    def get_custom_mod(self, mod_id: int) -> Tuple[int, dict]:
        if not self.token:
            return 401, {}
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        try:
            response = requests.get(
                f"{URL}/mods/{mod_id}", headers=headers, timeout=20
            )
            return response.status_code, response.json()
        except requests.RequestException as e:
            logger.error(f"Failed to fetch custom mod {mod_id}: {e}")
            return 0, {}

    def upload_custom_mod(
        self,
        category: str,
        name: str,
        file_path: str,
        preview_path: Optional[str] = None,
    ) -> Tuple[int, dict]:
        if not self.token:
            return 401, {"detail": "Требуется авторизация"}
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        mod_p = Path(file_path)
        if not mod_p.is_file():
            return 400, {"detail": "Файл мода не найден"}

        prev_p = Path(preview_path) if preview_path else None
        if prev_p is not None and not prev_p.is_file():
            prev_p = None

        # Prefer direct-to-R2 presigned PUT flow so files >100 MB bypass Cloudflare proxy limits
        try:
            init_payload: dict = {
                "filename": mod_p.name,
                "category": category,
                "size": mod_p.stat().st_size,
                "content_type": "application/octet-stream",
            }
            if prev_p is not None:
                init_payload["preview_filename"] = prev_p.name
                init_payload["preview_size"] = prev_p.stat().st_size
                init_payload["preview_content_type"] = "application/octet-stream"

            init_resp = requests.post(
                f"{URL}/mods/upload-init",
                headers={**headers, "Content-Type": "application/json"},
                json=init_payload,
                timeout=30,
            )
            if init_resp.status_code == 200:
                init_data = init_resp.json()
                if prev_p is not None and init_data.get("preview_upload_url"):
                    with open(prev_p, "rb") as prev_f:
                        p_put = requests.put(
                            init_data["preview_upload_url"],
                            data=prev_f,
                            headers={
                                "Content-Type": init_data.get("preview_content_type")
                                or "image/png"
                            },
                            timeout=120,
                        )
                    if not (200 <= p_put.status_code < 300):
                        return p_put.status_code, {
                            "detail": f"Ошибка загрузки превью в R2: HTTP {p_put.status_code}"
                        }

                with open(mod_p, "rb") as mod_f:
                    m_put = requests.put(
                        init_data["upload_url"],
                        data=mod_f,
                        headers={
                            "Content-Type": init_data.get("content_type")
                            or "application/octet-stream"
                        },
                        timeout=600,
                    )
                if not (200 <= m_put.status_code < 300):
                    return m_put.status_code, {
                        "detail": f"Ошибка прямой загрузки мода в R2: HTTP {m_put.status_code}"
                    }

                etag = (m_put.headers.get("ETag") or "").strip('"')
                comp_resp = requests.post(
                    f"{URL}/mods/upload-complete",
                    headers={**headers, "Content-Type": "application/json"},
                    json={
                        "name": name,
                        "category": init_data.get("category") or category,
                        "filename": mod_p.name,
                        "file_type": init_data.get("file_type"),
                        "s3_key": init_data["s3_key"],
                        "preview_s3_key": init_data.get("preview_s3_key"),
                        "md5": etag,
                        "is_public": True,
                    },
                    timeout=30,
                )
                try:
                    comp_payload = comp_resp.json()
                except Exception:
                    comp_payload = {"detail": comp_resp.text[:200]}
                return comp_resp.status_code, comp_payload
            elif init_resp.status_code != 404:
                try:
                    err_payload = init_resp.json()
                except Exception:
                    err_payload = {"detail": init_resp.text[:200]}
                return init_resp.status_code, err_payload
        except requests.RequestException as e:
            logger.error(f"Direct R2 mod upload failed: {e}")
            return 0, {"detail": str(e)}

        # Legacy multipart fallback if server does not yet expose /mods/upload-init
        data = {"category": category, "name": name}
        handles = []
        try:
            mod_f = open(mod_p, "rb")
            handles.append(mod_f)
            files = {"file": (mod_p.name, mod_f, "application/octet-stream")}
            if prev_p is not None:
                prev_f = open(prev_p, "rb")
                handles.append(prev_f)
                files["preview"] = (prev_p.name, prev_f, "application/octet-stream")
            response = requests.post(
                f"{URL}/mods/upload",
                headers=headers,
                data=data,
                files=files,
                timeout=180,
            )
            try:
                payload = response.json()
            except Exception:
                payload = {"detail": response.text[:200]}
            return response.status_code, payload
        except requests.RequestException as e:
            logger.error(f"Failed to upload custom mod: {e}")
            return 0, {"detail": str(e)}
        finally:
            for h in handles:
                try:
                    h.close()
                except OSError:
                    pass

    def delete_custom_mod(self, mod_id: int) -> Tuple[int, dict]:
        if not self.token:
            return 401, {"detail": "Требуется авторизация"}
        headers = {
            "accept": "application/json",
            "Authorization": self.token,
        }
        try:
            response = requests.delete(
                f"{URL}/mods/{mod_id}", headers=headers, timeout=20
            )
            try:
                payload = response.json()
            except Exception:
                payload = {}
            return response.status_code, payload
        except requests.RequestException as e:
            logger.error(f"Failed to delete custom mod {mod_id}: {e}")
            return 0, {"detail": str(e)}
