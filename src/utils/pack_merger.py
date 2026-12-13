import math
import os
import platform
import shutil
import subprocess
import sys
import threading
from pathlib import Path
from typing import Callable, Optional

from loguru import logger


class PackMergerError(Exception):
    pass


def _binary_name() -> str:
    return "packmerger.exe" if platform.system() == "Windows" else "packmerger"


def find_packmerger_binary() -> Optional[Path]:
    """Locate the compiled Go packmerger binary across dev, Nix, and PyInstaller builds."""
    bin_name = _binary_name()
    candidates: list[Path] = []

    if hasattr(sys, "_MEIPASS"):
        meipass = Path(sys._MEIPASS)
        candidates.extend(
            [
                meipass / bin_name,
                meipass / "packmerger" / bin_name,
                meipass / "bin" / bin_name,
            ]
        )

    if getattr(sys, "frozen", False):
        exe_dir = Path(sys.executable).resolve().parent
        candidates.extend([exe_dir / bin_name, exe_dir / "packmerger" / bin_name])

    repo_root = Path(__file__).resolve().parents[2]
    candidates.extend(
        [
            repo_root / "packmerger" / bin_name,
            repo_root / bin_name,
        ]
    )

    for candidate in candidates:
        if candidate.is_file():
            return candidate

    in_path = shutil.which(bin_name)
    if in_path:
        return Path(in_path)

    return None


def _ensure_packmerger_binary() -> Path:
    binary = find_packmerger_binary()
    if binary is not None:
        return binary

    # Dev fallback: if Go toolchain and packmerger sources are present, build on demand.
    repo_root = Path(__file__).resolve().parents[2]
    src_dir = repo_root / "packmerger"
    go_bin = shutil.which("go")
    if (src_dir / "go.mod").is_file() and go_bin:
        out_bin = src_dir / _binary_name()
        logger.info(f"Building packmerger binary with Go at {out_bin}")
        result = subprocess.run(
            [go_bin, "build", "-o", str(out_bin), "."],
            cwd=str(src_dir),
            capture_output=True,
            text=True,
        )
        if result.returncode == 0 and out_bin.is_file():
            return out_bin
        raise PackMergerError(
            f"Не удалось собрать packmerger: {result.stderr.strip() or result.stdout.strip()}"
        )

    raise PackMergerError(
        f"Бинарник совмещения паков ({_binary_name()}) не найден."
    )


def merge_packs_locally(
    main_pack_path: Path,
    sub_pack_path: Path,
    output_path: Path,
    dota_path: Optional[str | Path] = None,
    stop_event: Optional[threading.Event] = None,
    on_progress: Optional[Callable[[float], None]] = None,
    on_stage: Optional[Callable[[str], None]] = None,
    on_process_start: Optional[Callable[[subprocess.Popen], None]] = None,
) -> Path:
    """Run the local Go packmerger binary to combine two VPK packs into output_path."""
    if not main_pack_path.is_file():
        raise PackMergerError(f"Основной пак не найден: {main_pack_path.name}")
    if not sub_pack_path.is_file():
        raise PackMergerError(f"Дополнительный пак не найден: {sub_pack_path.name}")

    binary = _ensure_packmerger_binary()
    cmd = [
        str(binary),
        "-p1",
        str(main_pack_path),
        "-p2",
        str(sub_pack_path),
        "-out",
        str(output_path),
    ]

    if dota_path:
        vanilla_vpk = Path(dota_path) / "game" / "dota" / "pak01_dir.vpk"
        if vanilla_vpk.is_file():
            cmd.extend(["-vanilla", str(vanilla_vpk)])
        else:
            logger.warning(f"Vanilla pak01_dir.vpk not found at {vanilla_vpk}; merging without vanilla")

    logger.info(f"Running local packmerger: {' '.join(cmd)}")

    creationflags = 0
    if platform.system() == "Windows":
        creationflags = getattr(subprocess, "CREATE_NO_WINDOW", 0)

    proc = subprocess.Popen(
        cmd,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
        errors="replace",
        creationflags=creationflags,
    )
    if on_process_start is not None:
        on_process_start(proc)

    stderr_chunks: list[str] = []

    def _drain_stderr():
        if proc.stderr is None:
            return
        for line in proc.stderr:
            stripped = line.strip()
            if stripped:
                stderr_chunks.append(stripped)
                logger.warning(f"[packmerger] {stripped}")

    stderr_thread = threading.Thread(target=_drain_stderr, daemon=True)
    stderr_thread.start()

    try:
        if proc.stdout is not None:
            for line in proc.stdout:
                if stop_event is not None and stop_event.is_set():
                    proc.terminate()
                    break
                stripped = line.strip()
                if not stripped:
                    continue
                if stripped.startswith("PROGRESS:"):
                    if on_progress is not None:
                        try:
                            val = float(stripped.split(":", 1)[1].split(":", 1)[0])
                            if math.isfinite(val):
                                on_progress(max(0.0, min(100.0, val)))
                        except ValueError:
                            pass
                elif stripped.startswith("STAGE:"):
                    if on_stage is not None:
                        stage_name = stripped.split(":", 1)[1].strip()
                        if stage_name:
                            on_stage(stage_name)
                else:
                    logger.info(f"[packmerger] {stripped}")

        if stop_event is not None and stop_event.is_set():
            if proc.poll() is None:
                proc.terminate()
                try:
                    proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    proc.kill()
            if output_path.exists():
                try:
                    os.remove(output_path)
                except OSError:
                    pass
            raise PackMergerError("cancelled")

        returncode = proc.wait()
        stderr_thread.join(timeout=2)

        if returncode != 0:
            err_detail = "; ".join(stderr_chunks) or f"exit code {returncode}"
            raise PackMergerError(f"Ошибка совмещения паков: {err_detail}")

        if not output_path.is_file():
            raise PackMergerError("Файл совмещённого пака не был создан.")

        return output_path
    finally:
        if proc.poll() is None:
            proc.kill()
            proc.wait()
        for stream in (proc.stdout, proc.stderr):
            close_fn = getattr(stream, "close", None)
            if callable(close_fn) and not getattr(stream, "closed", False):
                close_fn()
