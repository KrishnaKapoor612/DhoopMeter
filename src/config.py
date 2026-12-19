"""Local .env loading. AWS credentials use the SDK provider chain."""
from pathlib import Path
from dotenv import load_dotenv

def load_local_env():
    return load_dotenv(Path(__file__).resolve().parents[1] / ".env", override=False)
