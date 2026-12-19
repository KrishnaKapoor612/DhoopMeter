"""Compatibility launcher for src.data.weather_dataset."""
import runpy
if __name__ == "__main__":
    runpy.run_module("src.data.weather_dataset", run_name="__main__")
