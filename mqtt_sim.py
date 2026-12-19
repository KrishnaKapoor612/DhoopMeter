"""Compatibility launcher for src.iot.mqtt_sim."""
import runpy
if __name__ == "__main__":
    runpy.run_module("src.iot.mqtt_sim", run_name="__main__")
