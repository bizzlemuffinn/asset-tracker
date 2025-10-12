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
  isFavorite: bool
  createdAt: Optional[str] = None
  updatedAt: Optional[str] = None

  class Config:
    from_attributes = True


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


