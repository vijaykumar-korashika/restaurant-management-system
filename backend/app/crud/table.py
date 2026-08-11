# app/crud/table.py
from sqlalchemy.orm import Session
from app.models.table import RestaurantTable
from app.schemas.table import TableCreate, TableUpdate

def get_tables(db: Session):
    return db.query(RestaurantTable).order_by(RestaurantTable.table_number).all()

def get_table(db: Session, table_id: int):
    return db.query(RestaurantTable).filter(RestaurantTable.id == table_id).first()

def create_table(db: Session, table: TableCreate):
    db_table = RestaurantTable(**table.model_dump())
    db.add(db_table)
    db.commit()
    db.refresh(db_table)
    return db_table

def update_table(db: Session, table_id: int, table: TableUpdate):
    db_table = get_table(db, table_id)
    if not db_table:
        return None
    for key, value in table.model_dump(exclude_unset=True).items():
        setattr(db_table, key, value)
    db.commit()
    db.refresh(db_table)
    return db_table

def delete_table(db: Session, table_id: int):
    db_table = get_table(db, table_id)
    if not db_table:
        return None
    db.delete(db_table)
    db.commit()
    return db_table