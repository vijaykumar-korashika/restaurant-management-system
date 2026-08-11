# app/schemas/menu.py
from pydantic import BaseModel
from typing import Optional

class MenuItemCreate(BaseModel):
    name: str
    category: str
    description: Optional[str] = None
    price: float
    is_available: bool = True
    image_url: Optional[str] = None

class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    is_available: Optional[bool] = None
    image_url: Optional[str] = None

class MenuItemOut(MenuItemCreate):
    id: int

    class Config:
        from_attributes = True