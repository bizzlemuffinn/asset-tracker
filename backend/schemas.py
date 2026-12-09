from pydantic import BaseModel, Field, PositiveFloat
from typing import Optional, List, Any


class AssetBase(BaseModel):
  name: str = Field(min_length=1, max_length=255)
  symbol: str = Field(min_length=1, max_length=32)


class AssetCreate(AssetBase):
  currentPrice: PositiveFloat = Field(..., description="Price in USD")


class AssetOut(BaseModel):
  id: str
  name: str
  symbol: str
  currentPrice: float
  change24h: Optional[float] = None
  volume24h: Optional[float] = None
  isFavorite: bool
  createdAt: Optional[str] = None
  updatedAt: Optional[str] = None

  class Config:
    from_attributes = True


def serialize_asset(a) -> "AssetOut":
  """Map an Asset ORM row to the camelCase API shape."""
  return AssetOut(
    id=a.id,
    name=a.name,
    symbol=a.symbol,
    currentPrice=float(a.current_price),
    change24h=float(a.change_24h) if a.change_24h is not None else None,
    volume24h=float(a.volume_24h) if a.volume_24h is not None else None,
    isFavorite=a.is_favorite,
    createdAt=a.created_at.isoformat() if a.created_at else None,
    updatedAt=a.updated_at.isoformat() if a.updated_at else None,
  )


class ToggleFavorite(BaseModel):
  isFavorite: bool


class ApiResponse(BaseModel):
  success: bool
  message: Optional[str] = None
  data: Optional[Any] = None

class ApiListResponse(BaseModel):
  success: bool
  message: Optional[str] = None
  data: List[AssetOut]


