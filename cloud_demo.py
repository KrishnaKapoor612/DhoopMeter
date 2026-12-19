"""Compatibility launcher for src.iot.cloud_demo."""
import runpy
from src.config import load_local_env
load_local_env()
if __name__ == "__main__":
    runpy.run_module("src.iot.cloud_demo", run_name="__main__")
