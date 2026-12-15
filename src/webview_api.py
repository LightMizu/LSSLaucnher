import inspect
import json
import shutil
import subprocess
import sys
import threading
import time
import webbrowser
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional

import webview
from loguru import logger
from playsound3 import playsound

from utils.api import API
from utils.auth import AuthUtil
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
            packs_path = Path(APP_DATA_PATH)
            if packs_path.exists():
                shutil.rmtree(packs_path)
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
        if status == 0:
            self._eval_js(
                "window.__lsslauncher_set_modal?.(true, 'Нет подключения к интернету или сервер недоступен. Проверьте соединение или включите VPN.')"
            )
        elif status == 200 and remember:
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
                    if status == 0:
                        self._eval_js(
                            "window.__lsslauncher_set_modal?.(true, 'Нет подключения к интернету или сервер недоступен. Проверьте соединение или включите VPN.')"
                        )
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
                    "window.__lsslauncher_set_modal?.(true, 'Нет подключения к интернету или не удалось скачать файл. Проверьте соединение или включите VPN.')"
                )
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

    def set_sound_enabled(self, enabled: bool):
        return self.on_change_sound(enabled)

    def save_settings(self, settings: Dict[str, Any]):
        if not isinstance(settings, dict):
            return {"ok": False, "error": "settings_must_be_object"}

        current = self.state.get("settings")
        if not isinstance(current, dict):
            current = {}

        current.update(settings)
        self.state["settings"] = current

        # Keep top-level keys synced when present in settings payload.
        dota_path = settings.get("dota_path") or settings.get("gameFolder")
        if isinstance(dota_path, str) and dota_path.strip():
            self.state["dota_path"] = dota_path.strip()
        if "sound_enabled" in settings:
            self.state["sound_enabled"] = bool(settings["sound_enabled"])
        elif "soundEnabled" in settings:
            self.state["sound_enabled"] = bool(settings["soundEnabled"])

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
