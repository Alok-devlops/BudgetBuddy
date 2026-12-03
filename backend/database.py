import os
import logging
from pathlib import Path
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv

logger = logging.getLogger("budgetbuddy.database")

# Load backend/.env safely regardless of current working directory
env_path = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=env_path)

db_user = os.getenv("DB_USER", "root")
db_password = os.getenv("DB_PASSWORD", "")
db_host = os.getenv("DB_HOST", "127.0.0.1")
db_port = os.getenv("DB_PORT", "3306")
db_name = os.getenv("DB_NAME", "budgetbuddy")

# Allow full DATABASE_URL override if present in environment
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    f"mysql+pymysql://{db_user}:{db_password}@{db_host}:{db_port}/{db_name}"
)

# Engine with connection pooling and stale connection detection
engine = create_engine(
    DATABASE_URL,
    pool_pre_ping=True,
    pool_recycle=3600,
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def get_db():
    """Dependency that yields an active database session and ensures cleanup."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db(target_engine=engine):
    """
    Initializes database tables safely and checks for backward-compatible
    schema migrations without dropping tables or losing existing records.
    """
    from models import Base
    # Create tables if not existing
    Base.metadata.create_all(bind=target_engine)

    # Safe migration check: ensure 'created_at' column exists in 'expenses'
    try:
        inspector = inspect(target_engine)
        if "expenses" in inspector.get_table_names():
            columns = [col["name"] for col in inspector.get_columns("expenses")]
            if "created_at" not in columns:
                logger.info("Safe Migration: Adding missing 'created_at' column to 'expenses'...")
                with target_engine.begin() as conn:
                    conn.execute(text(
                        "ALTER TABLE expenses ADD COLUMN created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP"
                    ))
                    conn.execute(text(
                        "UPDATE expenses SET created_at = CURRENT_TIMESTAMP WHERE created_at IS NULL"
                    ))
                logger.info("Safe Migration: 'created_at' column added successfully.")
    except Exception as exc:
        logger.warning("Schema inspection/migration check encountered non-fatal note: %s", exc)
