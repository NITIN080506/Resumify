from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

try:
    from ..config import settings
except ImportError:
    from config import settings

engine = create_engine(settings.DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()