from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
import asyncio

from db import get_db
from models import Asset
from schemas import AssetCreate, AssetOut, ToggleFavorite, ApiResponse, ApiListResponse
import crud
from utils.price_fetcher import fetch_price_coingecko

router = APIRouter()


@router.get("/assets", response_model=ApiListResponse)
def get_assets(db: Session = Depends(get_db)):
  assets = crud.list_assets(db)
  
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


@router.post("/assets", response_model=ApiResponse, status_code=201)
async def post_asset(payload: AssetCreate, db: Session = Depends(get_db)):
  symbol = payload.symbol.strip().upper()
  fetched_price = await fetch_price_coingecko(symbol)
  
  final_price = fetched_price if fetched_price is not None else payload.currentPrice
  
  asset = crud.create_asset(db, payload.name.strip(), symbol, final_price)
  data = AssetOut(
    id=asset.id,
    name=asset.name,
    symbol=asset.symbol,
    currentPrice=float(asset.current_price),
    isFavorite=asset.is_favorite,
    createdAt=asset.created_at.isoformat() if asset.created_at else None,
    updatedAt=asset.updated_at.isoformat() if asset.updated_at else None,
  )
  
  message = "Asset created with live price" if fetched_price is not None else "Asset created"
  return {"success": True, "message": message, "data": data}


@router.patch("/assets/{asset_id}/favorite", response_model=ApiResponse)
def patch_favorite(asset_id: str, payload: ToggleFavorite, db: Session = Depends(get_db)):
  asset = crud.toggle_favorite(db, asset_id, payload.isFavorite)
  if not asset:
    raise HTTPException(status_code=404, detail="Asset not found")
  data = AssetOut(
    id=asset.id,
    name=asset.name,
    symbol=asset.symbol,
    currentPrice=float(asset.current_price),
    isFavorite=asset.is_favorite,
    createdAt=asset.created_at.isoformat() if asset.created_at else None,
    updatedAt=asset.updated_at.isoformat() if asset.updated_at else None,
  )
  return {"success": True, "message": "Favorite updated", "data": data}


@router.patch("/assets/{asset_id}/price", response_model=ApiResponse)
async def update_asset_price(asset_id: str, db: Session = Depends(get_db)):
  asset = crud.get_asset(db, asset_id)
  if not asset:
    raise HTTPException(status_code=404, detail="Asset not found")
  
  fetched_price = await fetch_price_coingecko(asset.symbol)
  if fetched_price is None:
    raise HTTPException(status_code=400, detail="Price not available for this symbol")
  
  updated_asset = crud.update_asset_price(db, asset_id, fetched_price)
  data = AssetOut(
    id=updated_asset.id,
    name=updated_asset.name,
    symbol=updated_asset.symbol,
    currentPrice=float(updated_asset.current_price),
    isFavorite=updated_asset.is_favorite,
    createdAt=updated_asset.created_at.isoformat() if updated_asset.created_at else None,
    updatedAt=updated_asset.updated_at.isoformat() if updated_asset.updated_at else None,
  )
  return {"success": True, "message": "Price updated", "data": data}


@router.delete("/assets/{asset_id}", response_model=ApiResponse)
def delete_asset(asset_id: str, db: Session = Depends(get_db)):
  ok = crud.delete_asset(db, asset_id)
  if not ok:
    raise HTTPException(status_code=404, detail="Asset not found")
  return {"success": True, "message": "Asset deleted"}


