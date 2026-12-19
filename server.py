"""Compatibility launcher for src.api.server."""
import runpy
if __name__ == "__main__":
    runpy.run_module("src.api.server", run_name="__main__")
