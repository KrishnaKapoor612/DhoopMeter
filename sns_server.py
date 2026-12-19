"""Compatibility launcher for src.api.sns_server."""
import runpy
if __name__ == "__main__":
    runpy.run_module("src.api.sns_server", run_name="__main__")
