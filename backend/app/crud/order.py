# app/crud/order.py
from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.order import Order, OrderItem
from app.models.menu import MenuItem
from app.schemas.order import OrderCreate

def create_order(db: Session, customer_id: int, order_data: OrderCreate) -> Order:
    if not order_data.items:
        raise HTTPException(status_code=400, detail="Order must contain at least one item")

    order_items = []
    total = 0.0

    for entry in order_data.items:
        menu_item = db.query(MenuItem).filter(MenuItem.id == entry.menu_item_id).first()
        if not menu_item:
            raise HTTPException(status_code=404, detail=f"Menu item {entry.menu_item_id} not found")
        if not menu_item.is_available:
            raise HTTPException(status_code=400, detail=f"'{menu_item.name}' is currently unavailable")
        if entry.quantity < 1:
            raise HTTPException(status_code=400, detail="Quantity must be at least 1")

        subtotal = menu_item.price * entry.quantity
        total += subtotal
        order_items.append(OrderItem(
            menu_item_id=menu_item.id,
            item_name=menu_item.name,
            item_price=menu_item.price,
            quantity=entry.quantity,
            subtotal=subtotal,
        ))

    order = Order(customer_id=customer_id, total_price=total, items=order_items)
    db.add(order)
    db.commit()
    db.refresh(order)
    return order

def get_orders_for_customer(db: Session, customer_id: int):
    return db.query(Order).filter(Order.customer_id == customer_id).order_by(Order.created_at.desc()).all()

def get_order(db: Session, order_id: int):
    return db.query(Order).filter(Order.id == order_id).first()


def get_all_orders(db: Session):
    return db.query(Order).order_by(Order.created_at.desc()).all()

def update_order_status(db: Session, order_id: int, status: str):
    order = db.query(Order).filter(Order.id == order_id).first()
    if not order:
        return None
    order.status = status
    db.commit()
    db.refresh(order)
    return order