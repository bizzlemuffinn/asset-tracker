import uuid
from datetime import datetime
from sqlalchemy import String, Boolean, DateTime, Numeric
from sqlalchemy.orm import Mapped, mapped_column
from db import Base

class Asset(Base):
  __tablename__ = "assets"
  
  id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
  name: Mapped[str] = mapped_column(String(255), nullable=False)
  symbol: Mapped[str] = mapped_column(String(32), nullable=False, index=True)
  current_price: Mapped[float] = mapped_column(Numeric(18, 6), nullable=False)
  is_favorite: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
  created_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow)
  updated_at: Mapped[datetime] = mapped_column(DateTime, nullable=False, default=datetime.utcnow, onupdate=datetime.utcnow)
