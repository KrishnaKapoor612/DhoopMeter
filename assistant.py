"""Compatibility launcher for src.services.assistant."""
import runpy
from src.config import load_local_env
load_local_env()
if __name__ == "__main__":
    runpy.run_module("src.services.assistant", run_name="__main__")
