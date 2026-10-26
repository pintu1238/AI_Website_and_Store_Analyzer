#!/usr/bin/env python3
import os
import shutil
import sysconfig
from pathlib import Path

include = Path(sysconfig.get_paths()["include"])
print("include", include)
print("Python.h", (include / "Python.h").exists())
for name in (
    "gcc",
    "cc",
    str(Path.home() / "miniconda3/bin/x86_64-conda-linux-gnu-gcc"),
):
    print(name, shutil.which(name) or ("exists" if Path(name).exists() else None))
print("CC", os.environ.get("CC"))
