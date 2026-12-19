"""Stage only the files imported by the existing telemetry Lambda."""
from pathlib import Path
import shutil
ROOT = Path(__file__).resolve().parents[1]
TARGET = ROOT / "infrastructure" / "lambda_src"
FILES = ("src/__init__.py", "src/api/__init__.py", "src/api/backend.py",
         "src/core/__init__.py", "src/core/engine.py",
         "src/data/__init__.py", "src/data/forecast.py")
def stage():
    if TARGET.exists():
        shutil.rmtree(TARGET)
    for name in FILES:
        out = TARGET / name
        out.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(ROOT / name, out)
    return TARGET
if __name__ == "__main__":
    print(stage())
