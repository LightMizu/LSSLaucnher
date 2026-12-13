import hashlib
import platform
import re
import subprocess


def get_hwid(salt: str = "") -> str:
    """
    Возвращает кроссплатформенный уникальный идентификатор машины (HWID)
    """

    uuid_str = None
    system = platform.system()
    if system == "Windows":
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
        uuid_str = "example"
    hwid = hashlib.sha256((uuid_str + salt).encode()).hexdigest()
    return hwid