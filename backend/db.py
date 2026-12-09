import os
import logging
from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import sessionmaker, declarative_base
from dotenv import load_dotenv


load_dotenv()

DATABASE_URL = os.getenv("DATABASE_URL", "postgresql+psycopg://user:password@localhost:5432/assetdb")

if DATABASE_URL.startswith("postgresql+psycopg2"):
  DATABASE_URL = DATABASE_URL.replace("postgresql+psycopg2", "postgresql+psycopg", 1)
elif DATABASE_URL.startswith("postgresql://"):
  DATABASE_URL = DATABASE_URL.replace("postgresql://", "postgresql+psycopg://", 1)
elif DATABASE_URL.startswith("postgres://"):
  DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql+psycopg://", 1)

if DATABASE_URL.startswith("postgresql") and "sslmode=" not in DATABASE_URL:
  sep = '&' if '?' in DATABASE_URL else '?'
  DATABASE_URL = f"{DATABASE_URL}{sep}sslmode=require"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
  db = SessionLocal()
  try:
    yield db
  finally:
    db.close()


# Columns added after the initial schema. Kept here as a lightweight, idempotent
# migration so existing deployments pick them up without a full migration tool.
# (A proper tool like Alembic is the next step as the schema grows.)
_ADDED_COLUMNS = {
  "change_24h": "NUMERIC(12, 4)",
  "volume_24h": "NUMERIC(24, 2)",
}


def ensure_schema() -> None:
  """Add any missing columns to the assets table in-place.

  create_all() creates missing tables but never alters existing ones, so a
  deployment whose assets table predates these columns needs this top-up.
  """
  inspector = inspect(engine)
  if "assets" not in inspector.get_table_names():
    return
  existing = {col["name"] for col in inspector.get_columns("assets")}
  with engine.begin() as conn:
    for name, ddl_type in _ADDED_COLUMNS.items():
      if name not in existing:
        conn.execute(text(f"ALTER TABLE assets ADD COLUMN {name} {ddl_type}"))
        logging.getLogger("uvicorn").info("ensure_schema: added column assets.%s", name)


