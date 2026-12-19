"""Compatibility launcher for src.api.local_server."""
import runpy
if __name__ == "__main__":
    runpy.run_module("src.api.local_server", run_name="__main__")
