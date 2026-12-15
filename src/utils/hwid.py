import hashlib
import os
import platform
import re
import subprocess
import uuid
from pathlib import Path


def _get_or_create_fallback_id() -> str:
    """Возвращает стабильный локальный UUID, если системные ID недоступны."""
    fallback_path = Path.home() / ".lsslauncher_device_id"
    try:
        if fallback_path.exists():
            saved = fallback_path.read_text(encoding="utf-8").strip()
            if saved:
                return saved
        generated = str(uuid.uuid4())
        fallback_path.write_text(generated, encoding="utf-8")
        return generated
    except Exception:
        return f"{uuid.getnode()}-{platform.node()}"


def get_hwid(salt: str = "") -> str:
    """
    Возвращает кроссплатформенный уникальный идентификатор машины (HWID)
    """

    uuid_str = None
    system = platform.system()
    if system == "Windows":
        try:
            import winreg

            with winreg.OpenKey(
                winreg.HKEY_LOCAL_MACHINE,
                r"SOFTWARE\Microsoft\Cryptography",
            ) as key:
                value, _ = winreg.QueryValueEx(key, "MachineGuid")
                if value:
                    uuid_str = str(value).strip()
        except Exception:
            pass
        if not uuid_str:
            try:
                import wmi

                uuid_str = wmi.WMI().Win32_ComputerSystemProduct()[0].UUID
            except Exception:
                pass
        if not uuid_str:
            try:
                output = subprocess.check_output(
                    [
                        "powershell",
                        "-NoProfile",
                        "-Command",
                        "(Get-CimInstance -ClassName Win32_ComputerSystemProduct).UUID",
                    ],
                    text=True,
                    timeout=10,
                )
                uuid_str = output.strip()
            except Exception:
                pass
    elif system == "Linux":
        for machine_id_path in ("/etc/machine-id", "/var/lib/dbus/machine-id"):
            try:
                if os.path.exists(machine_id_path):
                    content = Path(machine_id_path).read_text(encoding="utf-8").strip()
                    if content:
                        uuid_str = content
                        break
            except Exception:
                pass
        if not uuid_str:
            try:
                df_out = subprocess.check_output(
                    ["df", "--output=source", "/"], text=True, timeout=5
                )
                lines = [line.strip() for line in df_out.splitlines() if line.strip()]
                if len(lines) >= 2:
                    device = lines[-1]
                    uuid_str = subprocess.check_output(
                        ["blkid", "-o", "value", "-s", "UUID", device],
                        text=True,
                        timeout=5,
                    ).strip()
            except Exception:
                pass
    elif system == "Darwin":
        try:
            output = subprocess.check_output(
                ["ioreg", "-rd1", "-c", "IOPlatformExpertDevice"],
                text=True,
                timeout=5,
            )
            match = re.search(r'"IOPlatformUUID"\s*=\s*"([^"]+)"', output)
            if match:
                uuid_str = match.group(1).strip()
        except Exception:
            pass

    if not uuid_str:
        uuid_str = _get_or_create_fallback_id()
    hwid = hashlib.sha256((uuid_str + salt).encode()).hexdigest()
    return hwid