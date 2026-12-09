from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from db import get_db
from schemas import AssetCreate, ToggleFavorite, ApiResponse, ApiListResponse, serialize_asset
import crud
from utils.price_fetcher import fetch_quote_coingecko

router = APIRouter()


@router.get("/assets", response_model=ApiListResponse)
def get_assets(db: Session = Depends(get_db)):
  assets = crud.list_assets(db)
  return {"success": True, "data": [serialize_asset(a) for a in assets]}


@router.post("/assets", response_model=ApiResponse, status_code=201)
async def post_asset(payload: AssetCreate, db: Session = Depends(get_db)):
  symbol = payload.symbol.strip().upper()
  quote = await fetch_quote_coingecko(symbol)

  if quote is not None:
    asset = crud.create_asset(db, payload.name.strip(), symbol,
                              quote["price"], quote["change_24h"], quote["volume_24h"])
    message = "Asset created with live price"
  else:
    asset = crud.create_asset(db, payload.name.strip(), symbol, payload.currentPrice)
    message = "Asset created"

  return {"success": True, "message": message, "data": serialize_asset(asset)}


@router.patch("/assets/{asset_id}/favorite", response_model=ApiResponse)
def patch_favorite(asset_id: str, payload: ToggleFavorite, db: Session = Depends(get_db)):
  asset = crud.toggle_favorite(db, asset_id, payload.isFavorite)
  if not asset:
    raise HTTPException(status_code=404, detail="Asset not found")
  return {"success": True, "message": "Favorite updated", "data": serialize_asset(asset)}


@router.patch("/assets/{asset_id}/price", response_model=ApiResponse)
async def update_asset_price(asset_id: str, db: Session = Depends(get_db)):
  asset = crud.get_asset(db, asset_id)
  if not asset:
    raise HTTPException(status_code=404, detail="Asset not found")

  quote = await fetch_quote_coingecko(asset.symbol)
  if quote is None:
    raise HTTPException(status_code=400, detail="Price not available for this symbol")

  updated_asset = crud.update_asset_price(db, asset_id, quote["price"],
                                          quote["change_24h"], quote["volume_24h"])
  return {"success": True, "message": "Price updated", "data": serialize_asset(updated_asset)}


@router.delete("/assets/{asset_id}", response_model=ApiResponse)
def delete_asset(asset_id: str, db: Session = Depends(get_db)):
  ok = crud.delete_asset(db, asset_id)
  if not ok:
    raise HTTPException(status_code=404, detail="Asset not found")
  return {"success": True, "message": "Asset deleted"}
