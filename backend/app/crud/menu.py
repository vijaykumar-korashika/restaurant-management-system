# app/crud/menu.py
from sqlalchemy.orm import Session
from app.models.menu import MenuItem
from app.schemas.menu import MenuItemCreate, MenuItemUpdate


def get_menu_items(db: Session):
    return db.query(MenuItem).all()

def get_menu_item(db: Session, item_id: int):
    return db.query(MenuItem).filter(MenuItem.id == item_id).first()

def create_menu_item(db: Session, item: MenuItemCreate):
    db_item = MenuItem(**item.model_dump())
    db.add(db_item)
    db.commit()
    db.refresh(db_item)
    return db_item

def update_menu_item(db: Session, item_id: int, item: MenuItemUpdate):
    db_item = get_menu_item(db, item_id)
    if not db_item:
        return None
    for key, value in item.model_dump(exclude_unset=True).items():
        setattr(db_item, key, value)
    db.commit()
    db.refresh(db_item)
    return db_item

def delete_menu_item(db: Session, item_id: int):
    db_item = get_menu_item(db, item_id)
    if not db_item:
        return None
    db.delete(db_item)
    db.commit()
    return db_item


def set_menu_item_availability(db: Session, item_id: int, is_available: bool):
    item = get_menu_item(db, item_id)
    if not item:
        return None
    item.is_available = is_available
    db.commit()
    db.refresh(item)
    return item