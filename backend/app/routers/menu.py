# app/routers/menu.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.menu import MenuItemCreate, MenuItemUpdate, MenuItemOut
from app.crud.menu import (
    get_menu_items, get_menu_item, create_menu_item,
    update_menu_item, delete_menu_item,
)
from app.core.deps import require_roles
from app.models.user import UserRole


router = APIRouter(prefix="/api/menu", tags=["Menu"])

@router.get("/", response_model=list[MenuItemOut])
def list_menu(db: Session = Depends(get_db)):
    return get_menu_items(db)

@router.get("/{item_id}", response_model=MenuItemOut)
def get_item(item_id: int, db: Session = Depends(get_db)):
    item = get_menu_item(db, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item

@router.post("/", response_model=MenuItemOut, status_code=201)
def add_item(
    item: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(UserRole.admin)),
):
    return create_menu_item(db, item)

@router.put("/{item_id}", response_model=MenuItemOut)
def edit_item(
    item_id: int,
    item: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(UserRole.admin)),
):
    updated = update_menu_item(db, item_id, item)
    if not updated:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return updated

@router.delete("/{item_id}", status_code=204)
def remove_item(
    item_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(UserRole.admin)),
):
    deleted = delete_menu_item(db, item_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Menu item not found")



@router.patch("/{item_id}/availability", response_model=MenuItemOut)
def toggle_availability(
    item_id: int,
    is_available: bool,
    db: Session = Depends(get_db),
    current_user=Depends(require_roles(UserRole.admin, UserRole.chef)),
):
    from app.crud.menu import set_menu_item_availability
    item = set_menu_item_availability(db, item_id, is_available)
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    return item