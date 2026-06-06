"""
Backward-compatibility shim.
Old code that imported from backend.database continues to work.
"""
from app.database.session import engine, SessionLocal
from app.database.base import Base


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
