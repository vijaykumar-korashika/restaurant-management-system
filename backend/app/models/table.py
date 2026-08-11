# app/models/table.py
import enum
from sqlalchemy import Column, Integer, String, Enum
from app.database import Base

class TableStatus(str, enum.Enum):
    available = "available"
    occupied = "occupied"
    reserved = "reserved"
    maintenance = "maintenance"

class RestaurantTable(Base):
    __tablename__ = "tables"

    id = Column(Integer, primary_key=True, index=True)
    table_number = Column(String, unique=True, nullable=False)
    capacity = Column(Integer, nullable=False)
    status = Column(Enum(TableStatus), default=TableStatus.available, nullable=False)
    location = Column(String, nullable=True)  # e.g. "Patio", "Main Hall", "Window"