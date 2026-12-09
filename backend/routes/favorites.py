from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from db import get_db
from schemas import ApiListResponse, serialize_asset
import crud


router = APIRouter()


@router.get("/favorites", response_model=ApiListResponse)
def get_favorites(db: Session = Depends(get_db)):
  assets = crud.list_favorites(db)
  return {"success": True, "data": [serialize_asset(a) for a in assets]}
