from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv
import os
import re
import logging

from routes.assets import router as assets_router
from routes.favorites import router as favorites_router
from db import Base, engine, ensure_schema


load_dotenv()

app = FastAPI(title="Asset Tracker API", version="1.0.0")

allow_all_cors = os.getenv("ALLOW_ALL_CORS") == "1"
origin_regex_env = os.getenv("FRONTEND_ORIGIN_REGEX")
origins_env = os.getenv("FRONTEND_ORIGINS")
if origins_env:
  allow_origins = [o.strip() for o in origins_env.split(",") if o.strip()]
else:
  allow_origins = [os.getenv("FRONTEND_ORIGIN", "http://localhost:3000")]

# Browsers reject the wildcard-origin + credentials combination, and reflecting
# every origin with credentials enabled is unsafe. Only allow credentials when
# origins are explicitly listed.
if allow_all_cors:
  app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
  )
else:
  app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    allow_origin_regex=origin_regex_env,
  )

app.include_router(assets_router, prefix="/api")
app.include_router(favorites_router, prefix="/api")


@app.get("/")
def root():
  return {
    "message": "Asset Tracker API",
    "version": "1.0.0",
    "endpoints": {
      "health": "/api/health",
      "assets": "/api/assets",
      "favorites": "/api/favorites"
    }
  }

@app.get("/api/health")
def health():
  return {"success": True, "message": "OK"}


@app.on_event("startup")
def on_startup():
  try:
    Base.metadata.create_all(bind=engine)
    ensure_schema()
  except Exception:
    raise
  logging.getLogger("uvicorn").info(
    "CORS config → allow_all=%s, origins=%s, origin_regex=%s",
    allow_all_cors,
    ",".join(allow_origins),
    origin_regex_env or "",
  )

