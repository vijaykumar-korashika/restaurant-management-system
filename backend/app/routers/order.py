from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.order import OrderCreate, OrderOut, OrderStatusUpdate
from app.crud.order import create_order, get_orders_for_customer, get_order, get_all_orders, update_order_status
from app.core.deps import get_current_user, require_roles
from app.models.user import User, UserRole

router = APIRouter(prefix="/api/orders", tags=["Orders"])

@router.post("/", response_model=OrderOut, status_code=201)
def place_order(
    order_data: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return create_order(db, current_user.id, order_data)

@router.get("/my", response_model=list[OrderOut])
def my_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_orders_for_customer(db, current_user.id)

@router.get("/", response_model=list[OrderOut])
def list_all_orders(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.chef, UserRole.waiter)),
):
    return get_all_orders(db)

@router.get("/{order_id}", response_model=OrderOut)
def get_single_order(
    order_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = get_order(db, order_id)
    if not order or order.customer_id != current_user.id:
        raise HTTPException(status_code=404, detail="Order not found")
    return order

@router.patch("/{order_id}/status", response_model=OrderOut)
def change_order_status(
    order_id: int,
    payload: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.chef, UserRole.waiter)),
):
    order = update_order_status(db, order_id, payload.status)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    return order