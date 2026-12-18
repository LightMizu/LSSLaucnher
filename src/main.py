import os
import platform
import sys
from pathlib import Path

# Add src to sys.path to ensure imports work correctly if run from outside
current_dir = Path(__file__).parent
if str(current_dir) not in sys.path:
    sys.path.append(str(current_dir))

# Configure Qt6 WebEngine cleanly on Linux before importing pywebview/Qt:
# - forces pywebview to use Qt6 (avoids missing GTK `gi` traceback);
# - uses xcb (XWayland) when DISPLAY is present so NVIDIA hardware GPU acceleration
#   works in Qt6 WebEngine without Wayland GBM failures.
if platform.system() == "Linux":
    os.environ.setdefault("PYWEBVIEW_GUI", "qt")
    os.environ.setdefault("QT_API", "pyqt6")
    if os.environ.get("DISPLAY"):
        os.environ.setdefault("QT_QPA_PLATFORM", "xcb")
    os.environ.setdefault(
        "QTWEBENGINE_CHROMIUM_FLAGS",
        "--enable-gpu-rasterization --ignore-gpu-blocklist --no-sandbox",
    )

import webview
from loguru import logger

from utils.helpers import get_folder
from webview_api import PyWebAPI

APP_LOG_PATH = Path(get_folder()) / "logs"


def main():
    os.makedirs(APP_LOG_PATH, exist_ok=True)
    logger.add(APP_LOG_PATH / "launcher.log", rotation="12:00")
    logger.info("Starting LSS Launcher with React UI")

    api = PyWebAPI()

    # Resolve UI path for both source runs and PyInstaller one-file mode.
    if hasattr(sys, "_MEIPASS"):
        ui_path = Path(sys._MEIPASS) / "ui" / "index.html"
    else:
        ui_path = current_dir.parent / "ui" / "index.html"

    if not ui_path.exists():
        logger.error(f"UI file not found at {ui_path}")
        # Fallback for dev environment or check current dir
        if Path("ui/index.html").exists():
            ui_path = Path("ui/index.html").resolve()
        else:
            logger.critical("Could not find ui/index.html")
            return

    logger.info(f"Loading UI from {ui_path}")

    _ = webview.create_window(
        "LSS Launcher",
        str(ui_path),
        # url="http://localhost:3000",
        js_api=api,
        frameless=True,
        easy_drag=False,
        min_size=(1000, 700),
        width=1200,
        height=800,
    )

    # Enable dev tools for debugging
    start_kwargs = {"debug": False, "http_server": True}
    if platform.system() == "Linux":
        start_kwargs["gui"] = os.environ.get("PYWEBVIEW_GUI", "qt")
    webview.start(**start_kwargs)


if __name__ == "__main__":
    main()
