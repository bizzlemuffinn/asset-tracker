from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import select

from models import Asset


def list_assets(db: Session) -> List[Asset]:
  return list(db.scalars(select(Asset).order_by(Asset.created_at.desc())))


def list_favorites(db: Session) -> List[Asset]:
  return list(db.scalars(select(Asset).where(Asset.is_favorite == True).order_by(Asset.created_at.desc())))


def create_asset(db: Session, name: str, symbol: str, current_price: float,
                 change_24h: Optional[float] = None, volume_24h: Optional[float] = None) -> Asset:
  asset = Asset(name=name, symbol=symbol.upper(), current_price=current_price,
                change_24h=change_24h, volume_24h=volume_24h)
  db.add(asset)
  db.commit()
  db.refresh(asset)
  return asset


def toggle_favorite(db: Session, asset_id: str, is_favorite: bool) -> Optional[Asset]:
  asset: Optional[Asset] = db.get(Asset, asset_id)
  if not asset:
    return None
  asset.is_favorite = is_favorite
  db.commit()
  db.refresh(asset)
  return asset


def get_asset(db: Session, asset_id: str) -> Optional[Asset]:
  return db.get(Asset, asset_id)


def update_asset_price(db: Session, asset_id: str, new_price: float,
                       change_24h: Optional[float] = None, volume_24h: Optional[float] = None) -> Optional[Asset]:
  asset: Optional[Asset] = db.get(Asset, asset_id)
  if not asset:
    return None
  asset.current_price = new_price
  asset.change_24h = change_24h
  asset.volume_24h = volume_24h
  db.commit()
  db.refresh(asset)
  return asset


def delete_asset(db: Session, asset_id: str) -> bool:
  asset: Optional[Asset] = db.get(Asset, asset_id)
  if not asset:
    return False
  db.delete(asset)
  db.commit()
  return True


