# app/schemas/table.py
from pydantic import BaseModel
from typing import Optional
from app.models.table import TableStatus

class TableCreate(BaseModel):
    table_number: str
    capacity: int
    location: Optional[str] = None
    status: TableStatus = TableStatus.available

class TableUpdate(BaseModel):
    table_number: Optional[str] = None
    capacity: Optional[int] = None
    location: Optional[str] = None
    status: Optional[TableStatus] = None

class TableOut(BaseModel):
    id: int
    table_number: str
    capacity: int
    location: Optional[str] = None
    status: TableStatus

    class Config:
        from_attributes = True