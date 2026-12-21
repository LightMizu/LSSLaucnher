import base64
import inspect
import io
import json
import os
import platform
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
import zipfile
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

import webview
from loguru import logger
from playsound3 import playsound

from utils.api import API
from utils.auth import AuthUtil
from utils.dota_patcher import DOTA_MOD_FOLDER
from utils.helpers import get_folder, get_uuid_file, human_readable_size, open_folder
from utils.install_pack import (
    APP_DATA_PATH,
    CustomPackInstallError,
    PackFileNotFoundError,
    delete_pack,
    get_dota2_install_path,
    launch_dota,
    patch_dota,
)
from utils.install_pack import (
    install_pack as install_pack_func,
)
from utils.pack_merger import PackMergerError, merge_packs_locally
from utils.vpk_stripper import sync_base_pack_overrides

PERSISTENCE_FILE = Path(get_folder()) / "persistence.json"
current_dir = Path(__file__).parent
if str(current_dir) not in sys.path:
    sys.path.append(str(current_dir))

if hasattr(sys, "_MEIPASS"):
    sound_path = Path(sys._MEIPASS) / "assets" / "notification.mp3"  # ignore
else:
    sound_path = current_dir.parent / "src" / "assets" / "notification.mp3"


class PyWebAPI:
    def __init__(self):
        self.api = API()
        self.auth = AuthUtil(self.api)
        self.state = self._load_state()
        self._download_cancel: dict[str, threading.Event] = {}
        self._download_lock = threading.Lock()
        # Initialize API token if present
        if self.state.get("token"):
            self.api.token = self.state["token"]

        self.current_mix_output: Optional[str] = None
        self.mix_running = False
        self._mix_lock = threading.Lock()
        self._mix_stop_event: Optional[threading.Event] = None
        self._mix_process: Optional[subprocess.Popen] = None
        self._mix_run_id = 0
        self._mix_state: Dict[str, Any] = {
            "stage": "idle",
            "progress": 0,
            "status": "Подготовка к совмещению...",
            "installProgress": 0,
            "error": None,
            "running": False,
            "ready": False,
        }

        # Cache for get_files
        self.files_cache = None
        self.files_cache_time = 0
        self.CACHE_DURATION = 300  # 5 minutes
        self._api_mods_cache: Dict[str, Dict[str, Any]] = {}
        self._cached_user_token: Optional[str] = None
        self._cached_user_role: Optional[str] = None
        self._font_preview_files: Dict[str, tuple[Path, str]] = {}
        self._font_preview_port: Optional[int] = None
        self._font_preview_lock = threading.Lock()
        self._is_fullscreen = False

    def _load_state(self) -> Dict[str, Any]:
        if PERSISTENCE_FILE.exists():
            try:
                with open(PERSISTENCE_FILE, "r", encoding="utf-8") as f:
                    loaded = json.load(f)
                    # Backward-compatible defaults for newly added settings keys.
                    loaded.setdefault("favorites", [])
                    loaded.setdefault("installed_packs", [])
                    loaded.setdefault("token", None)
                    loaded.setdefault("dota_path", "")
                    loaded.setdefault("sound_enabled", True)
                    loaded.setdefault("settings", {})
                    return loaded
            except Exception as e:
                logger.error(f"Failed to load state: {e}")
        return {
            "favorites": [],
            "installed_packs": [],
            "token": None,
            "dota_path": "",
            "sound_enabled": True,
            "settings": {},
        }

    def _invalidate_cache(self):
        self.files_cache = None
        self.files_cache_time = 0
        logger.debug("Cache invalidated")

    def _save_state(self):
        try:
            with open(PERSISTENCE_FILE, "w", encoding="utf-8") as f:
                json.dump(self.state, f, indent=4)
        except Exception as e:
            logger.error(f"Failed to save state: {e}")

    def _get_window(self):
        if webview.windows:
            return webview.windows[0]
        return None

    def _eval_js(self, script: str):
        window = self._get_window()
        if window is not None:
            window.evaluate_js(script)

    def _play_notification_sound(self):
        if not self.get_settings().get("soundEnabled"):
            return
        try:
            playsound(sound_path)
        except Exception as e:
            logger.warning(f"Failed to play notification sound: {e}")

    # =====================
    # GENERAL
    # =====================

    def get_about_data(self):
        # Using the hardcoded data from the example as requested to strictly follow the structure
        return {
            "appName": "LSS Launcher",
            "logoUrl": "https://i.imgur.com/yeCIPkD.png",
            "team": [
                {
                    "name": "BoneByte",
                    "role": "Developer",
                    "avatarUrl": "https://i.imgur.com/HQP9lIr.png",
                },
                {
                    "name": "Lsq",
                    "role": "Designer",
                    "avatarUrl": "https://i.imgur.com/CaeeUha.png",
                },
                {
                    "name": "Darkness",
                    "role": "Mod Creator",
                    "avatarUrl": "https://i.imgur.com/Pk0fgRX.png",
                },
            ],
            "changelog": [
                {
                    "version": "2.0.1",
                    "date": "25-02-2026",
                    "changes": [
                        "Исправленна кнопка скриншотов в главном меню",
                        "Исправленна кнопка переключениязвука в настроках",
                    ],
                },
                {
                    "version": "2.0.0",
                    "date": "25-02-2026",
                    "changes": [
                        "Полный редизайн интерфейса",
                    ],
                },
            ],
            "socials": [
                {"id": "telegram", "title": "Telegram", "icon": "telegram"},
            ],
        }

    def action(self, name: str, payload: dict):
        logger.info(f"ACTION: {name} {payload}")
        if payload["id"] == "telegram":
            webbrowser.open("https://t.me/lssnews")
        return {"ok": True}

    def open_pack_dir(self):
        try:
            packs_path = Path(APP_DATA_PATH)
            if packs_path.exists():
                open_folder(packs_path)
            else:
                logger.error(f"Pack directory not found: {packs_path}")
        except Exception as e:
            logger.error(f"Failed to open pack directory: {e}")

    def open_log_folder(self):
        try:
            log_path = Path(get_folder()) / "logs"
            if log_path.exists():
                open_folder(log_path)
            else:
                logger.error(f"Log directory not found: {log_path}")
        except Exception as e:
            logger.error(f"Failed to open log directory: {e}")

    def delete_cache(self):
        try:
            def _handle_remove_readonly(func, path, _exc_info):
                try:
                    os.chmod(path, 0o700)
                    func(path)
                except OSError:
                    pass

            packs_path = Path(APP_DATA_PATH)
            if packs_path.exists():
                shutil.rmtree(packs_path, onerror=_handle_remove_readonly)

            cache_path = Path(get_folder()) / "cache"
            if cache_path.exists():
                shutil.rmtree(cache_path, onerror=_handle_remove_readonly)

            self.state["installed_packs"] = []
            self._save_state()
            self._api_mods_cache.clear()
            self._invalidate_cache()
            return {"ok": True}
        except Exception as e:
            logger.error(f"Failed to delete cache: {e}")
            return {"ok": False, "error": str(e)}

    # =====================
    # SHOP
    # =====================

    def get_shop_items(self):
        current_time = time.time()

        # Check cache
        if self.files_cache and (
            current_time - self.files_cache_time < self.CACHE_DURATION
        ):
            files = self.files_cache
            logger.debug("Using cached files list")
        else:
            status, files = self.api.get_files(0, 100)
            if status != 200:
                return self.files_cache if self.files_cache else []
            self.files_cache = files
            self.files_cache_time = current_time
            logger.debug("Fetched new files list from API")

        # Transform to frontend expected format
        favorites = set(self.state.get("favorites", []))
        installed_ids = set(self.state.get("installed_packs", []))

        # Pre-calculate local file existence for all items to minimize IO in loop if possible,
        # but here we iterate anyway.
        from utils.api import APP_DATA_PATH

        packs_path = Path(APP_DATA_PATH)

        items = []
        for f in files:
            # Map existing fields to frontend fields
            # Frontend expects: id, name, size, category, isFavorite
            # Backend provides: id, name, size, type (maybe?), etc.
            # Assuming 'type' or similar maps to category, or hardcoding 'visual'
            # Looking at home.py, it uses file["id"], file["name"], file["size"]

            id_str = str(f.get("id"))
            is_installed = id_str in installed_ids

            name_file = get_uuid_file(id_str)  # Ensure string
            local_path = packs_path / name_file
            is_downloaded = local_path.exists()

            items.append(
                {
                    "id": id_str,  # Frontend expects string ID? Example uses "visual_pack_1"
                    "name": f.get("name"),
                    "size": human_readable_size(f.get("size", 0)),  # Use helper
                    "category": "visual",  # Defaulting for now as backend data structure isn't fully clear on category
                    "isFavorite": id_str in favorites,
                    "isInstalled": is_installed,
                    "isDownloaded": is_downloaded,
                    # Store original data for download
                    "_original": f,
                }
            )
        return items

    def get_installed_packs(self) -> List[str]:
        return list(self.state.get("installed_packs", []))

    def get_favorites(self) -> List[str]:
        return list(self.state.get("favorites", []))

    # =====================
    # LOGIN MENU
    # =====================

    def is_login(self) -> bool:
        if self.api.token:
            return self.auth.check_token_is_valid()
        return False

    def log(self, *args):
        logger.debug(f"{args}")

    def login(self, username: str, password: str, remember: bool) -> int:
        # We need HWID
        from utils.hwid import get_hwid

        hwid = get_hwid()

        status = self.api.get_token(username, password, hwid)
        if status == 200 and remember:
            self.state["token"] = self.api.token
            self._save_state()
        return status

    # =====================
    # MIX MENU
    # =====================

    _MERGE_STAGE_LABELS = {
        "opening": "Открытие архивов паков...",
        "reading_items": "Чтение items_game.txt...",
        "merging_items": "Объединение items_game.txt...",
        "resolving_deps": "Анализ зависимостей ресурсов...",
        "writing_vpk": "Сборка совмещённого VPK...",
        "done": "Завершение сборки...",
    }

    @staticmethod
    def _callable_accepts_kwarg(fn: Any, kwarg_name: str) -> bool:
        target = getattr(fn, "side_effect", None)
        if callable(target):
            fn = target
        try:
            sig = inspect.signature(fn)
        except (TypeError, ValueError):
            return False
        for param in sig.parameters.values():
            if param.kind == inspect.Parameter.VAR_KEYWORD or param.name == kwarg_name:
                return True
        return False

    def get_mix_status(self) -> Dict[str, Any]:
        """Return current mix progress/stage snapshot so UI survives tab switches."""
        with self._mix_lock:
            return dict(self._mix_state)

    def _update_mix_state(
        self,
        *,
        run_id: Optional[int] = None,
        stage: Optional[str] = None,
        progress: Optional[int] = None,
        status: Optional[str] = None,
        install_progress: Optional[int] = None,
        error: Any = ...,
        running: Optional[bool] = None,
        ready: Optional[bool] = None,
    ) -> bool:
        with self._mix_lock:
            if run_id is not None and self._mix_run_id != run_id:
                return False
            if stage is not None:
                self._mix_state["stage"] = stage
            if progress is not None:
                self._mix_state["progress"] = progress
            if status is not None:
                self._mix_state["status"] = status
            if install_progress is not None:
                self._mix_state["installProgress"] = install_progress
            if error is not ...:
                self._mix_state["error"] = error
            if running is not None:
                self._mix_state["running"] = running
            if ready is not None:
                self._mix_state["ready"] = ready
            return True

    def _ensure_local_pack(
        self,
        pack_id: str,
        stop_event: threading.Event,
        on_progress: Optional[Callable[[float], None]] = None,
        on_extract_start: Optional[Callable[[], None]] = None,
    ) -> Path:
        pack_id_str = str(pack_id)
        name_file = get_uuid_file(pack_id_str)
        local_path = Path(APP_DATA_PATH) / name_file
        if local_path.is_file():
            if on_progress is not None:
                on_progress(100.0)
            return local_path

        status, file_info = self.api.get_file(int(pack_id_str))
        if status != 200 or not isinstance(file_info, dict):
            raise PackMergerError(
                f"Не удалось получить данные пака #{pack_id_str} (код {status})."
            )

        download_url = file_info.get("download_url")
        if not download_url:
            raise PackMergerError(
                f"Не найдена ссылка для скачивания пака #{pack_id_str}."
            )
        md5 = file_info.get("md5")

        extract_notified = False
        for p in self.api.download_file(
            download_url, name_file, md5, stop_event=stop_event
        ):
            if stop_event.is_set():
                raise PackMergerError("cancelled")
            try:
                pct = max(0.0, min(100.0, float(p)))
            except (TypeError, ValueError):
                continue
            if on_progress is not None:
                # Reserve top 12% of the pack's download range for gzip extraction.
                on_progress(pct * 0.88)
            if pct >= 99.9 and not extract_notified:
                extract_notified = True
                if on_extract_start is not None:
                    on_extract_start()

        if stop_event.is_set():
            raise PackMergerError("cancelled")

        if not local_path.is_file():
            raise PackMergerError(f"Не удалось скачать пак #{pack_id_str}.")

        if on_progress is not None:
            on_progress(100.0)

        self._invalidate_cache()
        return local_path

    def start_mix(self, mainId: str, subId: str):
        main_id = str(mainId)
        sub_id = str(subId)

        with self._mix_lock:
            if self._mix_stop_event is not None:
                self._mix_stop_event.set()
            if self._mix_process is not None and self._mix_process.poll() is None:
                try:
                    self._mix_process.terminate()
                except OSError:
                    pass
            stop_event = threading.Event()
            self._mix_stop_event = stop_event
            self._mix_process = None
            self.current_mix_output = None
            self.mix_running = True
            self._mix_run_id += 1
            run_id = self._mix_run_id
            self._mix_state = {
                "stage": "merging",
                "progress": 0,
                "status": "Подготовка к совмещению...",
                "installProgress": 0,
                "error": None,
                "running": True,
                "ready": False,
            }

        def _set_process(proc: subprocess.Popen):
            with self._mix_lock:
                if self._mix_stop_event is stop_event and self._mix_run_id == run_id:
                    self._mix_process = proc

        def worker():
            last_pct = -1
            last_status = ""
            current_status = "Подготовка к совмещению..."

            def _is_active() -> bool:
                if stop_event.is_set():
                    return False
                with self._mix_lock:
                    return self._mix_run_id == run_id

            def _emit_build_progress(pct: float, status_text: Optional[str] = None):
                nonlocal last_pct, last_status, current_status
                if not _is_active():
                    return
                if status_text:
                    current_status = status_text
                clamped = max(0, min(100, int(round(pct))))
                if clamped < last_pct:
                    clamped = last_pct
                if clamped != last_pct or current_status != last_status:
                    last_pct = clamped
                    last_status = current_status
                    if not self._update_mix_state(
                        run_id=run_id,
                        stage="merging",
                        progress=clamped,
                        status=current_status,
                        running=True,
                        ready=False,
                    ):
                        return
                    self._eval_js(
                        f"window.__lsslauncher_on_mix_build_progress?.({clamped}, {json.dumps(current_status)})"
                    )

            try:
                if main_id == sub_id:
                    raise PackMergerError("Выберите два разных пака для совмещения.")

                _emit_build_progress(1, "Подготовка к совмещению...")

                dota_path = self._ensure_dota_path()
                if not dota_path:
                    raise PackMergerError(
                        "Не найдена директория Dota 2. Пожалуйста, укажите путь в настройках."
                    )

                packs_dir = Path(APP_DATA_PATH)
                need_main_dl = not (packs_dir / get_uuid_file(main_id)).is_file()
                need_sub_dl = not (packs_dir / get_uuid_file(sub_id)).is_file()

                if need_main_dl and need_sub_dl:
                    main_range = (2.0, 25.0)
                    sub_range = (25.0, 50.0)
                    merge_range = (50.0, 100.0)
                elif need_main_dl:
                    main_range = (2.0, 40.0)
                    sub_range = (40.0, 40.0)
                    merge_range = (40.0, 100.0)
                elif need_sub_dl:
                    main_range = (2.0, 2.0)
                    sub_range = (2.0, 40.0)
                    merge_range = (40.0, 100.0)
                else:
                    main_range = (2.0, 4.0)
                    sub_range = (4.0, 5.0)
                    merge_range = (5.0, 100.0)

                def _scale(val: float, bounds: tuple[float, float]) -> float:
                    lo, hi = bounds
                    return lo + (max(0.0, min(100.0, val)) / 100.0) * (hi - lo)

                if need_main_dl:
                    _emit_build_progress(main_range[0], "Скачивание основного пака...")
                main_pack_path = self._ensure_local_pack(
                    main_id,
                    stop_event,
                    on_progress=(
                        (lambda p: _emit_build_progress(_scale(p, main_range), "Скачивание основного пака..."))
                        if need_main_dl
                        else None
                    ),
                    on_extract_start=(
                        (lambda: _emit_build_progress(_scale(88.0, main_range), "Распаковка основного пака..."))
                        if need_main_dl
                        else None
                    ),
                )

                if need_sub_dl:
                    _emit_build_progress(sub_range[0], "Скачивание дополнительного пака...")
                sub_pack_path = self._ensure_local_pack(
                    sub_id,
                    stop_event,
                    on_progress=(
                        (lambda p: _emit_build_progress(_scale(p, sub_range), "Скачивание дополнительного пака..."))
                        if need_sub_dl
                        else None
                    ),
                    on_extract_start=(
                        (lambda: _emit_build_progress(_scale(88.0, sub_range), "Распаковка дополнительного пака..."))
                        if need_sub_dl
                        else None
                    ),
                )

                _emit_build_progress(merge_range[0], "Запуск совмещения паков...")

                output_name = f"mix_{main_id}_{sub_id}"
                output_path = Path(APP_DATA_PATH) / output_name

                def _on_merge_progress(pct: float):
                    _emit_build_progress(_scale(pct, merge_range))

                def _on_merge_stage(stage_key: str):
                    label = self._MERGE_STAGE_LABELS.get(stage_key)
                    if label:
                        _emit_build_progress(last_pct if last_pct >= 0 else merge_range[0], label)

                merge_kwargs: Dict[str, Any] = {
                    "main_pack_path": main_pack_path,
                    "sub_pack_path": sub_pack_path,
                    "output_path": output_path,
                    "dota_path": dota_path,
                    "stop_event": stop_event,
                    "on_process_start": _set_process,
                }
                if self._callable_accepts_kwarg(merge_packs_locally, "on_progress"):
                    merge_kwargs["on_progress"] = _on_merge_progress
                if self._callable_accepts_kwarg(merge_packs_locally, "on_stage"):
                    merge_kwargs["on_stage"] = _on_merge_stage

                merge_packs_locally(**merge_kwargs)

                if not _is_active():
                    return

                _emit_build_progress(100, "Совмещение завершено")
                with self._mix_lock:
                    if self._mix_run_id != run_id or stop_event.is_set():
                        return
                    self.current_mix_output = output_name
                    self._mix_state = {
                        "stage": "ready",
                        "progress": 100,
                        "status": "Совмещение завершено",
                        "installProgress": 0,
                        "error": None,
                        "running": False,
                        "ready": True,
                    }
                self._eval_js('window.__lsslauncher_on_mix_ready?.("merge")')
            except PackMergerError as e:
                if not _is_active() or str(e) == "cancelled":
                    logger.info("Local mix cancelled")
                    return
                logger.error(f"Local mix failed: {e}")
                self._update_mix_state(
                    run_id=run_id,
                    stage="error",
                    error=str(e),
                    running=False,
                    ready=False,
                )
                self._eval_js(
                    f"window.__lsslauncher_on_mix_error?.({json.dumps(str(e))})"
                )
            except Exception as e:
                if not _is_active():
                    return
                logger.error(f"Error in start_mix: {e}")
                self._update_mix_state(
                    run_id=run_id,
                    stage="error",
                    error=str(e),
                    running=False,
                    ready=False,
                )
                self._eval_js(
                    f"window.__lsslauncher_on_mix_error?.({json.dumps(str(e))})"
                )
            finally:
                with self._mix_lock:
                    if self._mix_stop_event is stop_event:
                        self._mix_process = None
                        self.mix_running = False

        threading.Thread(target=worker, daemon=True).start()

    def download_mix(self):
        output_name = self.current_mix_output
        if not output_name:
            err_msg = "Совмещённый пак не найден. Запустите совмещение заново."
            self._update_mix_state(stage="error", error=err_msg, running=False, ready=False)
            self._eval_js(
                f"window.__lsslauncher_on_mix_error?.({json.dumps(err_msg)})"
            )
            return

        with self._mix_lock:
            run_id = self._mix_run_id
            self._mix_state["stage"] = "downloading"
            self._mix_state["installProgress"] = 0
            self._mix_state["error"] = None

        def worker():
            try:
                dota_path = self._ensure_dota_path()
                if not dota_path:
                    logger.error("Dota path not found")
                    err_msg = "Не найдена директория Dota 2. Проверьте путь в настройках."
                    self._update_mix_state(
                        run_id=run_id, stage="error", error=err_msg, running=False, ready=False
                    )
                    self._eval_js(
                        f"window.__lsslauncher_on_mix_error?.({json.dumps(err_msg)})"
                    )
                    return

                self._update_mix_state(run_id=run_id, stage="downloading", install_progress=25)
                self._eval_js("window.__lsslauncher_on_mix_progress?.(25)")
                install_pack_func(output_name, dota_path, self.api)
                self._update_mix_state(run_id=run_id, stage="downloading", install_progress=100)
                self._eval_js("window.__lsslauncher_on_mix_progress?.(100)")

                installed = set(self.state.get("installed_packs", []))
                installed.add(str(output_name))
                self.state["installed_packs"] = list(installed)
                self._save_state()
                self._invalidate_cache()

                self._play_notification_sound()

                self._update_mix_state(
                    run_id=run_id,
                    stage="success",
                    install_progress=100,
                    running=False,
                    ready=False,
                )
                self._eval_js("window.__lsslauncher_on_mix_done?.()")
            except Exception as e:
                logger.error(f"Error in download_mix: {e}")
                self._update_mix_state(
                    run_id=run_id, stage="error", error=str(e), running=False, ready=False
                )
                self._eval_js(
                    f"window.__lsslauncher_on_mix_error?.({json.dumps(str(e))})"
                )

        threading.Thread(target=worker, daemon=True).start()

    def cancel_mix(self):
        with self._mix_lock:
            self.mix_running = False
            self.current_mix_output = None
            self._mix_run_id += 1
            if self._mix_stop_event is not None:
                self._mix_stop_event.set()
            if self._mix_process is not None and self._mix_process.poll() is None:
                try:
                    self._mix_process.terminate()
                except OSError:
                    pass
            self._mix_state = {
                "stage": "idle",
                "progress": 0,
                "status": "Подготовка к совмещению...",
                "installProgress": 0,
                "error": None,
                "running": False,
                "ready": False,
            }
        logger.info("Mix canceled")

    # =====================
    # HOME MENU
    # =====================
    def close(self):
        window = self._get_window()
        if window is not None:
            window.destroy()

    def minimize(self):
        window = self._get_window()
        if window is not None:
            window.minimize()

    def toggle_fullscreen(self) -> bool:
        window = self._get_window()
        if window is None:
            return False
        window.toggle_fullscreen()
        self._is_fullscreen = not getattr(self, "_is_fullscreen", False)
        return self._is_fullscreen

    def launch_game(self):
        launch_dota()

    def update_fix(self):
        dota_path = self._ensure_dota_path()
        if dota_path:
            patch_dota(dota_path)
            self._eval_js("window.__lsslauncher_on_update_fix_done?.()")

    def uninstall_pack(self):
        # Maybe delete pack?
        dota_path = self._ensure_dota_path()
        if dota_path:
            delete_pack(dota_path)
            self._eval_js("window.__lsslauncher_on_delete_pack_done?.()")
            self.state["installed_packs"] = []
            self._save_state()
            self._invalidate_cache()

    def cancel_download_pack(self, id: str):
        id = str(id)
        with self._download_lock:
            ev = self._download_cancel.get(id)
            if ev:
                ev.set()
        return True

    def download_pack(self, id: str):
        id = str(id)

        with self._download_lock:
            # если этот же id уже качается — не стартуем второй раз
            old = self._download_cancel.get(id)
            if old and not old.is_set():
                return

            ev = threading.Event()
            self._download_cancel[id] = ev

        def worker():
            try:
                status, file_info = self.api.get_file(int(id))
                js_id = json.dumps(id)
                if status != 200:
                    self._eval_js(
                        f"window.__lsslauncher_on_download_error?.({js_id}, 'file info error')"
                    )
                    return

                name_file = get_uuid_file(id)
                download_url = file_info.get("download_url")
                md5 = file_info.get("md5")

                for p in self.api.download_file(
                    download_url, name_file, md5, stop_event=ev
                ):
                    if ev.is_set():
                        return
                    self._eval_js(
                        f"window.__lsslauncher_on_download_progress?.({js_id}, {float(p)})"
                    )

                if ev.is_set():
                    return

                self._eval_js(f"window.__lsslauncher_on_download_done?.({js_id})")
                self._play_notification_sound()
                self._invalidate_cache()

            except Exception as e:
                logger.error(f"Download pack failed: {e}")
                self._eval_js(
                    f"window.__lsslauncher_on_download_error?.({json.dumps(id)}, 'error')"
                )
            finally:
                with self._download_lock:
                    cur = self._download_cancel.get(id)
                    if cur is ev:
                        self._download_cancel.pop(id, None)

        threading.Thread(target=worker, daemon=True).start()

    def install_pack(self, id: str):
        dota_path = self._ensure_dota_path()
        if not dota_path:
            return

        try:
            name_file = get_uuid_file(id)
            install_pack_func(name_file, dota_path, self.api)

            installed = set(self.state.get("installed_packs", []))
            installed.add(str(id))
            self.state["installed_packs"] = list(installed)
            self._save_state()
            self._invalidate_cache()
            self._eval_js("window.__lsslauncher_on_install_done?.()")

        except PackFileNotFoundError:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Файл пака не найден. Пожалуйста, скачайте пак заново.')"
            )
            logger.error(f"Pack file not found for installation: {id}")
        except FileNotFoundError:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Установлена неверная директория Dota 2. Пожалуйста, проверьте путь в настройках.')"
            )
            logger.error(f"Dota 2 directory is invalid for installation: {dota_path}")
        except CustomPackInstallError as e:
            self._eval_js(
                f"window.__lsslauncher_set_modal?.(true, {json.dumps(str(e))})"
            )
            logger.error(f"Install pack failed: {e}")
        except Exception as e:
            logger.error(f"Install pack failed: {e}")

    def toggle_favorite(self, id: str, isFavorite: bool):
        favorites = set(self.state.get("favorites", []))
        if isFavorite:
            favorites.add(str(id))
        else:
            favorites.discard(str(id))

        self.state["favorites"] = list(favorites)
        self._save_state()
        self._invalidate_cache()

    def open_pack_screenshots(self, id: str):
        # Check if we can get URL from file info
        default_url = "https://t.me/screenshotsofpacks"
        status, file_info = self.api.get_file(int(id))
        url = default_url
        if status == 200 and isinstance(file_info, dict):
            url = (
                file_info.get("screenshots")
                or file_info.get("screenshost")
                or default_url
            )
        threading.Thread(
            target=lambda: webbrowser.open(url),
            daemon=True,
        ).start()

    def add_custom_pack(self):
        def worker():
            try:
                data_path = Path(APP_DATA_PATH)
                if not data_path.exists():
                    files = []
                else:
                    files = [
                        p.name
                        for p in data_path.iterdir()
                        if p.is_file() and p.name.lower().endswith(".zip")
                    ]

                js_list = json.dumps(files)
                self._eval_js(f"window.__lsslauncher_select_custom?.({js_list})")
            except Exception as e:
                logger.error(f"add_custom_pack failed: {e}")

        threading.Thread(target=worker, daemon=True).start()

    def selected_custom(self, pack: str):
        # Prevent path traversal outside APP_DATA_PATH.
        if not isinstance(pack, str) or not pack or Path(pack).name != pack:
            logger.error(f"Rejected invalid custom pack filename: {pack!r}")
            return {"ok": False, "error": "invalid_pack_name"}

        # Install a custom pack selected from the packs folder
        dota_path = self._ensure_dota_path()
        if not dota_path:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Установлена неверная директория Dota 2. Пожалуйста, проверьте путь в настройках.')"
            )
            return {"ok": False, "error": "dota_path_not_found"}

        try:
            # `pack` is expected to be a filename (including extension) located in APP_DATA_PATH
            install_pack_func(pack, dota_path, self.api)

            installed = set(self.state.get("installed_packs", []))
            installed.add(str(pack))
            self.state["installed_packs"] = list(installed)
            self._save_state()
            self._invalidate_cache()
            return {"ok": True}
        except PackFileNotFoundError:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Файл выбранного пака не найден в папке packs.')"
            )
            logger.error(f"Selected custom pack file not found: {pack}")
            return {"ok": False, "error": "file_not_found"}
        except FileNotFoundError:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Установлена неверная директория Dota 2. Пожалуйста, проверьте путь в настройках.')"
            )
            logger.error(f"Dota 2 directory is invalid for custom pack: {dota_path}")
            return {"ok": False, "error": "invalid_dota_path"}
        except CustomPackInstallError as e:
            self._eval_js(
                f"window.__lsslauncher_set_modal?.(true, {json.dumps(str(e))})"
            )
            logger.error(f"selected_custom failed: {e}")
            return {"ok": False, "error": "invalid_custom_pack", "message": str(e)}
        except Exception as e:
            logger.error(f"selected_custom failed: {e}")
            return {"ok": False, "error": "exception", "message": str(e)}

    # =====================
    # SETTINGS
    # =====================
    def _extract_folder_path(self, payload: Any) -> Optional[str]:
        if isinstance(payload, str):
            value = payload.strip()
            return value or None

        if isinstance(payload, dict):
            # Frontends sometimes pass object payloads to pywebview API methods.
            for key in ("folder_path", "path", "dota_path"):
                value = payload.get(key)
                if isinstance(value, str) and value.strip():
                    return value.strip()
        return None

    def set_game_folder(self, folder_path: Any):
        normalized_path = self._extract_folder_path(folder_path)
        if not normalized_path:
            logger.error("empty_path")
            return {"ok": False, "error": "empty_path"}

        path = Path(normalized_path).expanduser()
        if not path.exists() or not path.is_dir():
            logger.error("invalid_path")
            return {"ok": False, "error": "invalid_path"}

        resolved = str(path.resolve())
        self.state["dota_path"] = resolved
        self._save_state()
        logger.success(f"resolved_path: {resolved}")
        return {"ok": True, "dota_path": resolved}

    def select_game_folder(self):
        try:
            window = self._get_window()
            if window is None:
                return {"ok": False, "error": "window_not_ready"}

            selected = window.create_file_dialog(webview.FileDialog.FOLDER)
            if not selected:
                return {"ok": False, "error": "cancelled"}

            # pywebview may return tuple/list depending on backend.
            selected_path = (
                selected[0] if isinstance(selected, (list, tuple)) else selected
            )
            print(selected_path)
            return {"ok": True, "path": selected_path}
        except Exception as e:
            logger.error(f"select_game_folder failed: {e}")
            return {"ok": False, "error": "dialog_error"}

    def on_change_sound(self, enabled: bool):
        self.state["sound_enabled"] = bool(enabled)
        self._save_state()
        return {"ok": True, "sound_enabled": self.state["sound_enabled"]}

    def save_settings(self, settings: Dict[str, Any]):
        if not isinstance(settings, dict):
            return {"ok": False, "error": "settings_must_be_object"}

        current = self.state.get("settings")
        if not isinstance(current, dict):
            current = {}

        current.update(settings)
        self.state["settings"] = current

        # Keep top-level keys synced when present in settings payload.
        if "dota_path" in settings and isinstance(settings["dota_path"], str):
            self.state["dota_path"] = settings["dota_path"]
        if "sound_enabled" in settings:
            self.state["sound_enabled"] = bool(settings["sound_enabled"])

        self._save_state()
        return {
            "ok": True,
            "settings": self.state["settings"],
            "dota_path": self.state.get("dota_path", ""),
            "sound_enabled": self.state.get("sound_enabled", True),
        }

    def get_settings(self):
        game_folder = self.state.get("dota_path") or self._ensure_dota_path() or ""
        sound_enabled = bool(self.state.get("sound_enabled", True))
        return {
            "gameFolder": game_folder,
            "soundEnabled": sound_enabled,
        }

    def _ensure_dota_path(self):
        path = self.state.get("dota_path")
        if not path:
            path = get_dota2_install_path()
            if path:
                self.state["dota_path"] = path
                self._save_state()
        return path

    # =====================
    # LOCAL CUSTOMIZATION MODS & HERO GRID
    # =====================
    @staticmethod
    def _get_mods_root() -> Path:
        if hasattr(sys, "_MEIPASS"):
            return Path(sys._MEIPASS) / "mods"
        return Path(__file__).resolve().parent.parent / "mods"

    @staticmethod
    def _get_custom_mods_dir() -> Path:
        d = Path(get_folder()) / "custom_mods"
        d.mkdir(parents=True, exist_ok=True)
        return d

    @staticmethod
    def _encode_preview_data_url(path: Path) -> Optional[str]:
        if not path.is_file():
            return None
        ext = path.suffix.lower().lstrip(".")
        mime = {
            "png": "image/png",
            "jpg": "image/jpeg",
            "jpeg": "image/jpeg",
            "webp": "image/webp",
        }.get(ext, "image/png")
        try:
            raw = base64.b64encode(path.read_bytes()).decode("ascii")
            return f"data:{mime};base64,{raw}"
        except OSError:
            return None

    def _load_custom_mods_raw(self) -> List[Dict[str, Any]]:
        cpath = self._get_custom_mods_dir() / "catalog.json"
        if not cpath.is_file():
            return []
        try:
            data = json.loads(cpath.read_text(encoding="utf-8"))
            return data if isinstance(data, list) else []
        except Exception as e:
            logger.error(f"Failed to read custom mods catalog: {e}")
            return []

    def _save_custom_mods_raw(self, items: List[Dict[str, Any]]):
        cpath = self._get_custom_mods_dir() / "catalog.json"
        cpath.write_text(
            json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8"
        )

    def _map_api_mod(self, raw: Dict[str, Any]) -> Dict[str, Any]:
        raw_id = raw.get("id")
        mod_id = f"api-mod-{raw_id}"
        size_bytes = int(raw.get("size") or 0)
        size_mb = round(size_bytes / (1024 * 1024), 2)
        preview_url = raw.get("preview_url")
        return {
            "id": mod_id,
            "apiModId": raw_id,
            "name": raw.get("name") or raw.get("filename") or f"Mod #{raw_id}",
            "category": raw.get("category") or "Интерфейс",
            "categorySlug": raw.get("category_slug") or "interface",
            "fileName": raw.get("filename") or "",
            "relPath": "",
            "downloadUrl": raw.get("download_url") or "",
            "fileType": raw.get("file_type") or "vpk",
            "md5": raw.get("md5") or "",
            "sizeMb": size_mb,
            "size": (
                f"{size_mb:.1f} MB"
                if size_mb >= 1
                else f"{max(1, round(size_bytes / 1024))} KB"
            ),
            "previews": [preview_url] if preview_url else [],
            "author": raw.get("author") or "LSS",
            "isCustom": bool(raw.get("is_owner", False)),
        }

    def can_manage_custom_mods(self) -> bool:
        if not self.api.token:
            self._cached_user_token = None
            self._cached_user_role = None
            return False
        if (
            self._cached_user_token == self.api.token
            and self._cached_user_role is not None
        ):
            return self._cached_user_role == "admin"
        try:
            from utils.hwid import get_hwid

            status, user_info = self.api.get_me(get_hwid())
            if status == 200 and isinstance(user_info, dict):
                role = str(user_info.get("role") or "").lower()
                self._cached_user_token = self.api.token
                self._cached_user_role = role
                return role == "admin"
        except Exception as e:
            logger.warning(f"Failed to check admin role: {e}")
        return False

    def get_local_mods(self) -> List[Dict[str, Any]]:
        api_entries: List[Dict[str, Any]] = []
        if self.api.token:
            try:
                status, raw_mods = self.api.get_custom_mods(limit=500)
                if status == 200 and isinstance(raw_mods, list):
                    new_cache: Dict[str, Dict[str, Any]] = {}
                    for raw in raw_mods:
                        if not isinstance(raw, dict) or raw.get("id") is None:
                            continue
                        mapped = self._map_api_mod(raw)
                        new_cache[mapped["id"]] = mapped
                        api_entries.append(mapped)
                    self._api_mods_cache = new_cache
                elif self._api_mods_cache:
                    api_entries = list(self._api_mods_cache.values())
            except Exception as e:
                logger.warning(f"Failed to fetch mods catalog from API: {e}")
                if self._api_mods_cache:
                    api_entries = list(self._api_mods_cache.values())

        installed = set(self.state.get("installed_local_mods", []))
        for item in api_entries:
            item["installed"] = item.get("id") in installed
        return api_entries

    def get_font_preview_data_url(self, mod_id: str) -> Dict[str, Any]:
        """Download/cache a font mod from R2 and return a base64 data URL of its .ttf/.otf for live preview."""
        entry = self._api_mods_cache.get(mod_id)
        if not entry and isinstance(mod_id, str) and mod_id.startswith("api-mod-") and self.api.token:
            try:
                api_id = int(mod_id.removeprefix("api-mod-"))
                status, fresh = self.api.get_custom_mod(api_id)
                if status == 200 and isinstance(fresh, dict) and fresh.get("id") is not None:
                    entry = self._map_api_mod(fresh)
                    self._api_mods_cache[entry["id"]] = entry
            except Exception as e:
                return {"ok": False, "error": str(e)}
        if not entry:
            return {"ok": False, "error": "Шрифт не найден."}

        try:
            src_file = self._resolve_mod_source_file(entry, self._get_mods_root())
        except Exception as e:
            return {"ok": False, "error": str(e)}
        if not src_file or not src_file.is_file():
            return {"ok": False, "error": "Не удалось загрузить файл шрифта."}

        suffix = src_file.suffix.lower()
        raw_font: Optional[bytes] = None
        mime = "font/ttf"
        if suffix in {".ttf", ".otf"}:
            raw_font = src_file.read_bytes()
            mime = "font/otf" if suffix == ".otf" else "font/ttf"
        elif suffix == ".zip":
            try:
                with zipfile.ZipFile(src_file, "r") as zf:
                    font_members = [
                        m for m in zf.namelist()
                        if not m.endswith("/") and m.lower().endswith((".ttf", ".otf"))
                    ]
                    if font_members:
                        # Prefer radiance/regular weight when multiple fonts exist in a Dota font pack
                        def _score(m: str) -> tuple:
                            low = Path(m).name.lower()
                            return (
                                0 if "radiance" in low else 1,
                                0 if ("regular" in low or "medium" in low or "-" not in low) else 1,
                                len(low),
                            )

                        chosen = sorted(font_members, key=_score)[0]
                        raw_font = zf.read(chosen)
                        mime = "font/otf" if chosen.lower().endswith(".otf") else "font/ttf"
            except Exception as e:
                return {"ok": False, "error": str(e)}

        if not raw_font:
            return {"ok": False, "error": "В архиве не найден файл .ttf или .otf."}

        raw_font = self._sanitize_sfnt_for_browser(raw_font)
        safe_fam = f"lss-preview-{mod_id}".replace(" ", "-")
        # For large fonts (>4 MB, e.g. 55 MB CJK-extended Nothing Font), serve over
        # an ephemeral loopback HTTP server instead of base64 IPC or blocked file:// URIs.
        if len(raw_font) > 4 * 1024 * 1024:
            ext = ".otf" if mime == "font/otf" else ".ttf"
            cache_dir = Path(get_folder()) / "cache" / "font_previews"
            cache_dir.mkdir(parents=True, exist_ok=True)
            out_font = cache_dir / f"{safe_fam}{ext}"
            if not out_font.is_file() or out_font.stat().st_size != len(raw_font):
                out_font.write_bytes(raw_font)
            port = self._ensure_font_preview_server()
            self._font_preview_files[safe_fam] = (out_font, mime)
            return {
                "ok": True,
                "dataUrl": f"http://127.0.0.1:{port}/{safe_fam}",
                "fontFamily": safe_fam,
            }

        b64 = base64.b64encode(raw_font).decode("ascii")
        return {
            "ok": True,
            "dataUrl": f"data:{mime};base64,{b64}",
            "fontFamily": safe_fam,
        }

    def _ensure_font_preview_server(self) -> int:
        from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

        with self._font_preview_lock:
            if self._font_preview_port is not None:
                return self._font_preview_port

            registry = self._font_preview_files

            class _FontPreviewHandler(BaseHTTPRequestHandler):
                def do_GET(self):  # noqa: N802
                    key = self.path.lstrip("/").split("?", 1)[0]
                    item = registry.get(key)
                    if not item or not item[0].is_file():
                        self.send_response(404)
                        self.end_headers()
                        return
                    fpath, content_type = item
                    data = fpath.read_bytes()
                    self.send_response(200)
                    self.send_header("Content-Type", content_type)
                    self.send_header("Content-Length", str(len(data)))
                    self.send_header("Access-Control-Allow-Origin", "*")
                    self.send_header("Cache-Control", "public, max-age=3600")
                    self.end_headers()
                    self.wfile.write(data)

                def log_message(self, format, *args):  # noqa: A002
                    return

            srv = ThreadingHTTPServer(("127.0.0.1", 0), _FontPreviewHandler)
            port = int(srv.server_address[1])
            thread = threading.Thread(target=srv.serve_forever, daemon=True)
            thread.start()
            self._font_preview_port = port
            return port

    @staticmethod
    def _sanitize_sfnt_for_browser(raw_font: bytes) -> bytes:
        """Fix truncated OS/2 version headers (e.g. version=5 with 96-byte length)
        commonly found in Dota 2 font mods so Chromium OTS accepts them for preview.
        """
        import struct

        if len(raw_font) < 12:
            return raw_font
        sfnt, num_tables = struct.unpack_from(">4sH", raw_font, 0)
        if sfnt not in (b"OTTO", b"\x00\x01\x00\x00", b"true", b"typ1"):
            return raw_font
        if 12 + num_tables * 16 > len(raw_font):
            return raw_font

        buf = bytearray(raw_font)
        modified = False
        head_offset: Optional[int] = None
        head_length = 0

        def _calc_checksum(data: memoryview) -> int:
            pad = (-len(data)) & 3
            padded = bytes(data) + (b"\x00" * pad)
            total = 0
            for (val,) in struct.iter_unpack(">I", padded):
                total = (total + val) & 0xFFFFFFFF
            return total

        for i in range(num_tables):
            rec_off = 12 + i * 16
            tag, _csum, offset, length = struct.unpack_from(">4sIII", buf, rec_off)
            if offset + length > len(buf):
                continue
            if tag == b"head" and length >= 12:
                head_offset = offset
                head_length = length
            elif tag == b"OS/2" and length >= 2:
                ver = struct.unpack_from(">H", buf, offset)[0]
                target_ver = ver
                if ver >= 5 and length < 100:
                    target_ver = 4 if length >= 96 else (1 if length >= 86 else 0)
                elif ver in (2, 3, 4) and length < 96:
                    target_ver = 1 if length >= 86 else 0
                elif ver == 1 and length < 86:
                    target_ver = 0
                if target_ver != ver:
                    struct.pack_into(">H", buf, offset, target_ver)
                    new_csum = _calc_checksum(memoryview(buf)[offset : offset + length])
                    struct.pack_into(">I", buf, rec_off + 4, new_csum)
                    modified = True

        if modified and head_offset is not None and head_length >= 12:
            struct.pack_into(">I", buf, head_offset + 8, 0)
            whole_sum = _calc_checksum(memoryview(buf))
            adj = (0xB1B0AFBA - whole_sum) & 0xFFFFFFFF
            struct.pack_into(">I", buf, head_offset + 8, adj)

        return bytes(buf) if modified else raw_font

    def pick_mod_file(self, kind: str = "mod") -> Dict[str, Any]:
        window = self._get_window()
        if window is None:
            return {"ok": False, "error": "window_not_ready"}

        file_types = (
            ("Изображения (*.png;*.jpg;*.jpeg;*.webp)",)
            if kind == "image"
            else ("Моды Dota 2 (*.vpk;*.zip;*.ttf;*.otf)",)
        )
        try:
            selected = window.create_file_dialog(
                webview.FileDialog.OPEN,
                file_types=file_types,
            )
            if not selected:
                return {"ok": False, "error": "cancelled"}
            path_str = selected[0] if isinstance(selected, (list, tuple)) else selected
            p = Path(path_str)
            return {"ok": True, "path": str(p), "fileName": p.name, "stem": p.stem}
        except Exception as e:
            logger.error(f"pick_mod_file failed: {e}")
            return {"ok": False, "error": str(e)}

    def add_custom_local_mod(
        self, category: str, name: str, file_path: str, preview_path: str = ""
    ) -> Dict[str, Any]:
        if not self.api.token:
            return {
                "ok": False,
                "error": "Войдите в аккаунт, чтобы добавлять моды.",
            }
        if not self.can_manage_custom_mods():
            return {
                "ok": False,
                "error": "Добавлять моды может только администратор.",
            }

        cat_slug_map = {
            "Фоны": "backgrounds",
            "Худы": "huds",
            "Шейдеры": "shaders",
            "Карты": "maps",
            "Деревья": "trees",
            "Оптимизация": "optimization",
            "Клики": "clicks",
            "Денай": "deny",
            "Интерфейс": "interface",
            "Шрифты": "fonts",
            "Darkness": "darkness",
        }
        cat_ru = category if category in cat_slug_map else "Интерфейс"

        src = Path(file_path).expanduser()
        if not src.is_file():
            return {"ok": False, "error": "Выбранный файл мода не найден."}
        ext = src.suffix.lower().lstrip(".")
        allowed_exts = {"vpk", "zip", "ttf", "otf"}
        if ext not in allowed_exts:
            return {
                "ok": False,
                "error": "Поддерживаются только файлы .vpk, .zip, .ttf и .otf.",
            }

        preview_arg: Optional[str] = None
        if preview_path:
            p_src = Path(preview_path).expanduser()
            if p_src.is_file():
                preview_arg = str(p_src)

        display_name = (name or "").strip() or src.stem
        status, payload = self.api.upload_custom_mod(
            category=cat_ru,
            name=display_name,
            file_path=str(src),
            preview_path=preview_arg,
        )
        if status not in (200, 201) or not isinstance(payload, dict) or "id" not in payload:
            detail = (
                payload.get("detail")
                if isinstance(payload, dict)
                else None
            )
            return {
                "ok": False,
                "error": detail or f"Ошибка загрузки мода на сервер (HTTP {status}).",
            }

        mapped = self._map_api_mod(payload)
        self._api_mods_cache[mapped["id"]] = mapped
        logger.success(f"Uploaded custom mod '{display_name}' ({cat_ru}) -> {mapped['id']}")
        return {"ok": True, "mod": mapped}

    def delete_custom_local_mod(self, mod_id: str) -> Dict[str, Any]:
        if isinstance(mod_id, str) and mod_id.startswith("api-mod-"):
            if not self.api.token:
                return {"ok": False, "error": "Требуется авторизация."}
            if not self.can_manage_custom_mods():
                return {
                    "ok": False,
                    "error": "Удалять моды может только администратор.",
                }
            try:
                api_id = int(mod_id.removeprefix("api-mod-"))
            except ValueError:
                return {"ok": False, "error": "Некорректный идентификатор мода."}

            status, payload = self.api.delete_custom_mod(api_id)
            if status not in (200, 204):
                detail = (
                    payload.get("detail") if isinstance(payload, dict) else None
                )
                return {
                    "ok": False,
                    "error": detail or f"Не удалось удалить мод (HTTP {status}).",
                }

            self._api_mods_cache.pop(mod_id, None)
            cache_dir = Path(get_folder()) / "cache" / "api_mods"
            if cache_dir.is_dir():
                for cached in cache_dir.glob(f"{api_id}_*"):
                    try:
                        cached.unlink(missing_ok=True)
                    except OSError:
                        pass

            installed = self.state.get("installed_local_mods", [])
            if mod_id in installed:
                self.state["installed_local_mods"] = [m for m in installed if m != mod_id]
                self._save_state()
            return {"ok": True}

        items = self._load_custom_mods_raw()
        kept: List[Dict[str, Any]] = []
        removed: Optional[Dict[str, Any]] = None
        for item in items:
            if item.get("id") == mod_id:
                removed = item
            else:
                kept.append(item)
        if removed is None:
            return {"ok": False, "error": "Пользовательский мод не найден."}

        for key in ("customPath", "previewPath"):
            p_str = removed.get(key)
            if p_str:
                try:
                    Path(p_str).unlink(missing_ok=True)
                except OSError:
                    pass

        self._save_custom_mods_raw(kept)
        return {"ok": True}

    def _resolve_mod_source_file(
        self, entry: Dict[str, Any], mods_root: Path
    ) -> Optional[Path]:
        if entry.get("customPath"):
            p = Path(entry["customPath"])
            return p if p.is_file() else None
        if entry.get("relPath"):
            p = mods_root / entry["relPath"]
            return p if p.is_file() else None
        if entry.get("apiModId") is not None:
            import requests

            api_id = int(entry["apiModId"])
            md5 = (entry.get("md5") or "nomd5")[:16]
            ext = entry.get("fileType") or "vpk"
            cache_dir = Path(get_folder()) / "cache" / "api_mods"
            cache_dir.mkdir(parents=True, exist_ok=True)
            cached = cache_dir / f"{api_id}_{md5}.{ext}"
            if cached.is_file():
                return cached

            url = entry.get("downloadUrl")
            if self.api.token:
                status, fresh = self.api.get_custom_mod(api_id)
                if status == 200 and isinstance(fresh, dict) and fresh.get("download_url"):
                    url = fresh["download_url"]
                    mapped = self._map_api_mod(fresh)
                    self._api_mods_cache[mapped["id"]] = mapped
            if not url:
                return None

            tmp = cached.with_suffix(cached.suffix + ".part")
            with requests.get(
                url, stream=True, timeout=180, headers={"User-Agent": "lss-launcher"}
            ) as resp:
                resp.raise_for_status()
                with open(tmp, "wb") as out_f:
                    for chunk in resp.iter_content(chunk_size=65536):
                        if chunk:
                            out_f.write(chunk)
            tmp.replace(cached)
            return cached
        url = entry.get("downloadUrl")
        if url:
            import requests

            cache_dir = Path(get_folder()) / "cache" / "d2pfx"
            cache_dir.mkdir(parents=True, exist_ok=True)
            ext = entry.get("fileType") or ("zip" if url.lower().endswith(".zip") else "vpk")
            cached = cache_dir / f"{entry['id']}.{ext}"
            if not cached.is_file():
                resp = requests.get(
                    url, timeout=60, headers={"User-Agent": "lss-launcher"}
                )
                resp.raise_for_status()
                cached.write_bytes(resp.content)
            return cached
        return None

    def install_local_mods(self, mod_ids: List[str]) -> Dict[str, Any]:
        if not isinstance(mod_ids, list):
            return {"ok": False, "error": "mod_ids must be a list"}

        dota_path = self._ensure_dota_path()
        if not dota_path:
            return {
                "ok": False,
                "error": "Не найдена директория Dota 2. Укажите путь в настройках.",
            }

        mods_root = self._get_mods_root()
        catalog: Dict[str, Dict[str, Any]] = {}
        catalog_path = mods_root / "catalog.json"
        if catalog_path.is_file():
            try:
                for item in json.loads(catalog_path.read_text(encoding="utf-8")):
                    catalog[item["id"]] = item
            except Exception as e:
                return {"ok": False, "error": str(e)}
        for ci in self._load_custom_mods_raw():
            catalog[ci["id"]] = ci
        for aid, aentry in self._api_mods_cache.items():
            catalog[aid] = aentry

        # Hydrate any api-mod-* IDs that aren't cached yet
        if self.api.token:
            for mid in mod_ids:
                if isinstance(mid, str) and mid.startswith("api-mod-") and mid not in catalog:
                    try:
                        api_id = int(mid.removeprefix("api-mod-"))
                        status, fresh = self.api.get_custom_mod(api_id)
                        if status == 200 and isinstance(fresh, dict) and fresh.get("id") is not None:
                            mapped = self._map_api_mod(fresh)
                            catalog[mapped["id"]] = mapped
                            self._api_mods_cache[mapped["id"]] = mapped
                    except (ValueError, Exception) as e:
                        logger.warning(f"Failed to hydrate custom mod {mid}: {e}")

        vpk_folder = Path(dota_path) / "game" / DOTA_MOD_FOLDER
        vpk_folder.mkdir(parents=True, exist_ok=True)
        patch_dota(dota_path=str(dota_path))

        # Remove previously installed catalog slots (pak10..pak99), preserving pak01 (main pack) and pak02..05 (visual customizer)
        preserved = {
            "pak01_dir.vpk",
            "pak02_dir.vpk",
            "pak03_dir.vpk",
            "pak04_dir.vpk",
            "pak05_dir.vpk",
        }
        for existing in vpk_folder.glob("pak*_dir.vpk"):
            if existing.name not in preserved:
                try:
                    existing.unlink()
                except OSError:
                    pass

        slot = 10
        installed: List[str] = []
        has_hud_mod = False
        has_bg_mod = False
        fonts_dir = vpk_folder / "panorama" / "fonts"
        dota_fonts_dir = Path(dota_path) / "game" / "dota" / "panorama" / "fonts"

        for mod_id in mod_ids:
            entry = catalog.get(mod_id)
            if not entry:
                continue
            try:
                src_file = self._resolve_mod_source_file(entry, mods_root)
            except Exception as e:
                logger.error(f"Failed to download mod {mod_id}: {e}")
                return {"ok": False, "error": f"Не удалось скачать мод «{entry.get('name', mod_id)}»: {e}"}
            if not src_file or not src_file.is_file():
                logger.warning(f"Mod file missing for {mod_id}")
                continue

            cat_slug = str(entry.get("categorySlug") or "").lower()
            cat_name = str(entry.get("category") or "")
            if cat_slug == "huds" or cat_name == "Худы":
                has_hud_mod = True
            elif cat_slug == "backgrounds" or cat_name == "Фоны":
                has_bg_mod = True

            suffix = src_file.suffix.lower()
            if suffix == ".vpk":
                dest = vpk_folder / f"pak{slot:02d}_dir.vpk"
                shutil.copy2(src_file, dest)
                slot += 1
                installed.append(mod_id)
            elif suffix in {".ttf", ".otf"}:
                self._backup_dota_fonts(dota_fonts_dir)
                dota_fonts_dir.mkdir(parents=True, exist_ok=True)
                fonts_dir.mkdir(parents=True, exist_ok=True)
                raw_bytes = src_file.read_bytes()
                font_name = Path(entry.get("fileName") or src_file.name).name
                (fonts_dir / font_name).write_bytes(raw_bytes)
                (dota_fonts_dir / font_name).write_bytes(raw_bytes)
                self._clear_fontconfig_cache()
                installed.append(mod_id)
            elif suffix == ".zip":
                with zipfile.ZipFile(src_file, "r") as zf:
                    inner_target = (entry.get("innerVpk") or "").lower()
                    vpk_members = [
                        m for m in zf.namelist() if m.lower().endswith(".vpk")
                    ]
                    if inner_target:
                        exact = [m for m in vpk_members if Path(m).name.lower() == inner_target]
                        if exact:
                            vpk_members = exact
                    if vpk_members:
                        for member in vpk_members:
                            dest = vpk_folder / f"pak{slot:02d}_dir.vpk"
                            with zf.open(member) as src_s, open(dest, "wb") as dst_s:
                                shutil.copyfileobj(src_s, dst_s)
                            slot += 1
                        installed.append(mod_id)
                    else:
                        font_members = [
                            m
                            for m in zf.namelist()
                            if m.lower().endswith((".ttf", ".otf"))
                        ]
                        if font_members:
                            self._backup_dota_fonts(dota_fonts_dir)
                            dota_fonts_dir.mkdir(parents=True, exist_ok=True)
                            fonts_dir.mkdir(parents=True, exist_ok=True)
                            for member in font_members:
                                fname = Path(member).name
                                raw_bytes = zf.read(member)
                                (fonts_dir / fname).write_bytes(raw_bytes)
                                (dota_fonts_dir / fname).write_bytes(raw_bytes)
                            self._clear_fontconfig_cache()
                            installed.append(mod_id)

        try:
            sync_base_pack_overrides(
                vpk_folder,
                force_strip_background=has_bg_mod,
                force_strip_hud=has_hud_mod,
            )
        except Exception as e:
            logger.error(f"Failed to sync base pack overrides after mod install: {e}")

        self.state["installed_local_mods"] = installed
        self._save_state()
        logger.success(f"Installed {len(installed)} customization mods")
        return {"ok": True, "installed": installed}

    def _find_steam_userdata_cfg_dirs(self) -> List[Path]:
        candidates: List[Path] = []
        dota_path = self._ensure_dota_path()
        if dota_path:
            # .../steamapps/common/dota 2 beta -> Steam root is 3 levels up
            steam_root = Path(dota_path).resolve().parents[2]
            if (steam_root / "userdata").is_dir():
                candidates.append(steam_root / "userdata")

        system = platform.system()
        if system == "Linux":
            for p in (
                Path.home() / ".steam" / "steam" / "userdata",
                Path.home() / ".local" / "share" / "Steam" / "userdata",
            ):
                if p.is_dir() and p not in candidates:
                    candidates.append(p)
        elif system == "Darwin":
            p = Path.home() / "Library" / "Application Support" / "Steam" / "userdata"
            if p.is_dir() and p not in candidates:
                candidates.append(p)

        cfg_dirs: List[Path] = []
        for userdata in candidates:
            for user_dir in userdata.iterdir():
                if not user_dir.is_dir() or not user_dir.name.isdigit():
                    continue
                cfg_dir = user_dir / "570" / "remote" / "cfg"
                if (user_dir / "570").exists() or cfg_dir.exists():
                    cfg_dir.mkdir(parents=True, exist_ok=True)
                    cfg_dirs.append(cfg_dir)
        return cfg_dirs

    def install_hero_grid_file(self) -> Dict[str, Any]:
        window = self._get_window()
        if window is None:
            return {"ok": False, "error": "window_not_ready"}

        selected = window.create_file_dialog(
            webview.FileDialog.OPEN,
            file_types=("Hero Grid JSON (*.json)",),
        )
        if not selected:
            return {"ok": False, "error": "cancelled"}

        src_path = Path(
            selected[0] if isinstance(selected, (list, tuple)) else selected
        )
        if not src_path.is_file():
            return {"ok": False, "error": "Файл не найден"}

        try:
            raw = src_path.read_text(encoding="utf-8")
            parsed = json.loads(raw)
            if not isinstance(parsed, (dict, list)):
                return {"ok": False, "error": "Некорректный формат JSON"}
        except Exception as e:
            return {"ok": False, "error": f"Ошибка чтения JSON: {e}"}

        cfg_dirs = self._find_steam_userdata_cfg_dirs()
        if not cfg_dirs:
            return {
                "ok": False,
                "error": "Не найдены папки Steam userdata для Dota 2 (570).",
            }

        for cfg_dir in cfg_dirs:
            dest = cfg_dir / "hero_grid_config.json"
            if dest.is_file():
                shutil.copy2(dest, cfg_dir / "hero_grid_config.backup.json")
            dest.write_text(raw, encoding="utf-8")

        logger.success(f"Installed hero_grid_config.json to {len(cfg_dirs)} account(s)")
        return {"ok": True, "count": len(cfg_dirs), "path": str(cfg_dirs[0])}

    @staticmethod
    def _backup_dota_fonts(dota_fonts_dir: Path):
        backup_dir = dota_fonts_dir.parent / "fonts_lss_backup"
        if dota_fonts_dir.is_dir() and not backup_dir.exists():
            shutil.copytree(dota_fonts_dir, backup_dir)
            logger.info(f"Backed up original Dota fonts to {backup_dir}")

    @staticmethod
    def _clear_fontconfig_cache():
        if platform.system() == "Windows":
            temp_dir = os.environ.get("TEMP") or os.environ.get("TMP")
            if temp_dir:
                fc_dir = Path(temp_dir) / "fontconfig"
                if fc_dir.is_dir():
                    shutil.rmtree(fc_dir, ignore_errors=True)

    def restore_dota_fonts(self) -> Dict[str, Any]:
        dota_path = self._ensure_dota_path()
        if not dota_path:
            return {
                "ok": False,
                "error": "Не найдена директория Dota 2. Укажите путь в настройках.",
            }
        dota_fonts_dir = Path(dota_path) / "game" / "dota" / "panorama" / "fonts"
        backup_dir = dota_fonts_dir.parent / "fonts_lss_backup"
        mod_fonts_dir = Path(dota_path) / "game" / DOTA_MOD_FOLDER / "panorama" / "fonts"

        if mod_fonts_dir.is_dir():
            shutil.rmtree(mod_fonts_dir, ignore_errors=True)

        restored = False
        if backup_dir.is_dir():
            if dota_fonts_dir.is_dir():
                shutil.rmtree(dota_fonts_dir, ignore_errors=True)
            shutil.copytree(backup_dir, dota_fonts_dir)
            restored = True

        self._clear_fontconfig_cache()
        if restored:
            logger.success("Restored original Dota 2 fonts from backup")
            return {"ok": True, "restored": True}
        return {
            "ok": True,
            "restored": False,
            "message": "Резервная копия не найдена (шрифты не изменялись или уже стандартные).",
        }

    def install_gridstudio_pack_base64(self, b64_zip: str) -> Dict[str, Any]:
        if not isinstance(b64_zip, str) or not b64_zip.strip():
            return {"ok": False, "error": "Пустой архив сборки GridStudio."}

        dota_path = self._ensure_dota_path()
        if not dota_path:
            return {
                "ok": False,
                "error": "Не найдена директория Dota 2. Укажите путь в настройках.",
            }

        try:
            zip_bytes = base64.b64decode(b64_zip)
        except Exception as e:
            return {"ok": False, "error": f"Ошибка декодирования архива: {e}"}

        vpk_folder = Path(dota_path) / "game" / DOTA_MOD_FOLDER
        vpk_folder.mkdir(parents=True, exist_ok=True)
        patch_dota(dota_path=str(dota_path))

        dota_fonts_dir = Path(dota_path) / "game" / "dota" / "panorama" / "fonts"
        gs_paks = {"pak02_dir.vpk", "pak03_dir.vpk", "pak04_dir.vpk", "pak05_dir.vpk"}
        written_paks: List[str] = []
        written_cursors = 0
        written_fonts = 0

        try:
            with zipfile.ZipFile(io.BytesIO(zip_bytes), "r") as zf:
                names = zf.namelist()
                has_cursors = any("/resource/cursor/" in n.replace("\\", "/") for n in names)
                if has_cursors:
                    cursor_dir = vpk_folder / "resource" / "cursor"
                    if cursor_dir.is_dir():
                        shutil.rmtree(cursor_dir, ignore_errors=True)

                for member in names:
                    norm = member.replace("\\", "/").lstrip("/")
                    if norm.endswith("/") or ".." in norm.split("/"):
                        continue

                    parts = norm.split("/")
                    # game/dota_russian/pak0X_dir.vpk -> game/DotaLSS/pak0X_dir.vpk
                    if len(parts) >= 3 and parts[0] == "game" and parts[-1] in gs_paks:
                        dest = vpk_folder / parts[-1]
                        dest.write_bytes(zf.read(member))
                        written_paks.append(parts[-1])
                    # game/dota_russian/resource/cursor/... -> game/DotaLSS/resource/cursor/...
                    elif "resource/cursor/" in norm:
                        rel_cursor = norm.split("resource/cursor/", 1)[1]
                        dest = vpk_folder / "resource" / "cursor" / rel_cursor
                        dest.parent.mkdir(parents=True, exist_ok=True)
                        dest.write_bytes(zf.read(member))
                        written_cursors += 1
                    # game/dota/panorama/fonts/... -> game/dota/panorama/fonts/...
                    elif "panorama/fonts/" in norm:
                        rel_font = norm.split("panorama/fonts/", 1)[1]
                        if not rel_font or rel_font.endswith("/"):
                            continue
                        self._backup_dota_fonts(dota_fonts_dir)
                        dest = dota_fonts_dir / rel_font
                        dest.parent.mkdir(parents=True, exist_ok=True)
                        dest.write_bytes(zf.read(member))
                        written_fonts += 1
        except zipfile.BadZipFile:
            return {"ok": False, "error": "Повреждённый ZIP-архив GridStudio."}
        except Exception as e:
            logger.error(f"install_gridstudio_pack_base64 failed: {e}")
            return {"ok": False, "error": str(e)}

        # Remove stale GridStudio pak02..05 that were not in this build
        for pak_name in gs_paks:
            if pak_name not in written_paks:
                stale = vpk_folder / pak_name
                if stale.is_file():
                    try:
                        stale.unlink()
                    except OSError:
                        pass

        if written_fonts > 0:
            self._clear_fontconfig_cache()

        try:
            sync_base_pack_overrides(vpk_folder)
        except Exception as e:
            logger.error(f"Failed to sync base pack overrides after customizer install: {e}")

        logger.success(
            f"Installed customization pack: paks={written_paks}, cursors={written_cursors}, fonts={written_fonts}"
        )
        return {
            "ok": True,
            "paks": written_paks,
            "cursors": written_cursors,
            "fonts": written_fonts,
        }

    def remove_gridstudio_pack(self) -> Dict[str, Any]:
        dota_path = self._ensure_dota_path()
        if not dota_path:
            return {
                "ok": False,
                "error": "Не найдена директория Dota 2. Укажите путь в настройках.",
            }
        vpk_folder = Path(dota_path) / "game" / DOTA_MOD_FOLDER
        for pak_name in ("pak02_dir.vpk", "pak03_dir.vpk", "pak04_dir.vpk", "pak05_dir.vpk"):
            p = vpk_folder / pak_name
            if p.is_file():
                try:
                    p.unlink()
                except OSError:
                    pass
        cursor_dir = vpk_folder / "resource" / "cursor"
        if cursor_dir.is_dir():
            shutil.rmtree(cursor_dir, ignore_errors=True)
        try:
            sync_base_pack_overrides(vpk_folder)
        except Exception as e:
            logger.error(f"Failed to restore base pack overrides after removing customizer: {e}")
        return {"ok": True}

    def install_hero_grid_json(self, raw_json: str) -> Dict[str, Any]:
        if not isinstance(raw_json, str) or not raw_json.strip():
            return {"ok": False, "error": "Пустой JSON сетки героев."}
        try:
            parsed = json.loads(raw_json)
            if not isinstance(parsed, (dict, list)):
                return {"ok": False, "error": "Некорректный формат JSON."}
        except Exception as e:
            return {"ok": False, "error": f"Ошибка разбора JSON: {e}"}

        cfg_dirs = self._find_steam_userdata_cfg_dirs()
        if not cfg_dirs:
            return {
                "ok": False,
                "error": "Не найдены папки Steam userdata для Dota 2 (570).",
            }

        for cfg_dir in cfg_dirs:
            dest = cfg_dir / "hero_grid_config.json"
            if dest.is_file():
                shutil.copy2(dest, cfg_dir / "hero_grid_config.backup.json")
            dest.write_text(raw_json, encoding="utf-8")

        logger.success(f"Installed hero_grid_config.json to {len(cfg_dirs)} account(s)")
        return {"ok": True, "count": len(cfg_dirs), "path": str(cfg_dirs[0])}

    def get_dota_texts(self, key: str = "russian") -> Dict[str, Any]:
        import hashlib
        import requests

        files_map = {
            "russian": "dota_russian.txt",
            "abilities": "abilities_russian.txt",
        }
        fname = files_map.get(str(key))
        if not fname:
            return {"ok": False, "error": f"Неизвестный набор текстов: {key}"}

        cache_dir = Path(get_folder()) / "cache"
        cache_dir.mkdir(parents=True, exist_ok=True)
        cache_file = cache_dir / fname

        text: Optional[str] = None
        if cache_file.is_file() and (time.time() - cache_file.stat().st_mtime) < 6 * 3600:
            try:
                text = cache_file.read_text(encoding="utf-8")
            except OSError:
                text = None

        if not text:
            url = f"https://raw.githubusercontent.com/spirit-bear-productions/dota_vpk_updates/main/resource/localization/{fname}"
            try:
                resp = requests.get(url, timeout=45, headers={"User-Agent": "lss-launcher"})
                resp.raise_for_status()
                text = resp.text.lstrip("\ufeff")
                cache_file.write_text(text, encoding="utf-8")
            except Exception as e:
                if cache_file.is_file():
                    text = cache_file.read_text(encoding="utf-8")
                else:
                    return {"ok": False, "error": f"Не удалось загрузить {fname}: {e}"}

        sha = hashlib.sha256(text.encode("utf-8")).hexdigest()
        return {
            "ok": True,
            "text": text,
            "sha": sha,
            "updated": int(time.time() * 1000),
        }

    def get_dota_styles(self) -> Dict[str, Any]:
        import requests

        cache_dir = Path(get_folder()) / "cache"
        cache_dir.mkdir(parents=True, exist_ok=True)
        cache_file = cache_dir / "dota_styles.json"

        if cache_file.is_file() and (time.time() - cache_file.stat().st_mtime) < 6 * 3600:
            try:
                return json.loads(cache_file.read_text(encoding="utf-8"))
            except Exception:
                pass

        try:
            resp = requests.get(
                "https://gridstudio.me/api/catalog/dota-styles",
                timeout=60,
                headers={"User-Agent": "lss-launcher"},
            )
            resp.raise_for_status()
            data = resp.json()
            cache_file.write_text(json.dumps(data, ensure_ascii=False), encoding="utf-8")
            return data
        except Exception as e:
            if cache_file.is_file():
                return json.loads(cache_file.read_text(encoding="utf-8"))
            return {"ok": False, "error": f"Не удалось загрузить стили Dota: {e}"}
