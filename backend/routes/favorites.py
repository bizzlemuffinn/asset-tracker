from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from db import get_db
from schemas import AssetOut, ApiListResponse
import crud


router = APIRouter()


@router.get("/favorites", response_model=ApiListResponse)
def get_favorites(db: Session = Depends(get_db)):
  assets = crud.list_favorites(db)
  data = [
    AssetOut(
      id=a.id,
      name=a.name,
      symbol=a.symbol,
      currentPrice=float(a.current_price),
      isFavorite=a.is_favorite,
      createdAt=a.created_at.isoformat() if a.created_at else None,
      updatedAt=a.updated_at.isoformat() if a.updated_at else None,
    )
    for a in assets
  ]
  return {"success": True, "data": data}


