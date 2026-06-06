"""
TrafficSense 2.0 — Backend Entry Point.
Replaces the old flat main.py with the new modular app package.
"""
import sys
import os

# Ensure backend/ directory is on the path
sys.path.insert(0, os.path.dirname(__file__))

from app.main import app

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
