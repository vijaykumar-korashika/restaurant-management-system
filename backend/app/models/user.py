# app/models/user.py
import enum
from sqlalchemy import Column, Integer, String, Enum, Boolean, DateTime, func
from app.database import Base

class UserRole(str, enum.Enum):
    admin = "admin"
    chef = "chef"
    waiter = "waiter"
    customer = "customer"

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    full_name = Column(String, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(UserRole), default=UserRole.customer, nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())


    