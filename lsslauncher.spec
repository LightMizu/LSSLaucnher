# -*- mode: python ; coding: utf-8 -*-
from pathlib import Path

packmerger_binaries = []
for candidate in (Path("packmerger/packmerger.exe"), Path("packmerger/packmerger")):
    if candidate.is_file():
        packmerger_binaries.append((str(candidate), "packmerger"))


a = Analysis(
    ["src/main.py"],
    pathex=["src"],
    binaries=packmerger_binaries,
    datas=[("src/assets", "assets"), ("ui", "ui"), ("mods", "mods")],
    hiddenimports=["webview_api"],
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=[],
    noarchive=False,
    optimize=0,
)
pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    a.binaries,
    a.datas,
    [],
    name="lsslauncher",
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=True,
    upx_exclude=[],
    runtime_tmpdir=None,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    uac_admin=True,
    icon=["build_assets/setup.ico"],
)
