# app/routers/table.py
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database import get_db
from app.schemas.table import TableCreate, TableUpdate, TableOut
from app.crud.table import get_tables, get_table, create_table, update_table, delete_table
from app.core.deps import require_roles, get_current_user
from app.models.user import UserRole, User

router = APIRouter(prefix="/api/tables", tags=["Tables"])

@router.get("/", response_model=list[TableOut])
def list_tables(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_tables(db)

@router.post("/", response_model=TableOut, status_code=201)
def add_table(
    table: TableCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin)),
):
    return create_table(db, table)

@router.put("/{table_id}", response_model=TableOut)
def edit_table(
    table_id: int,
    table: TableUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin, UserRole.waiter)),
):
    updated = update_table(db, table_id, table)
    if not updated:
        raise HTTPException(status_code=404, detail="Table not found")
    return updated

@router.delete("/{table_id}", status_code=204)
def remove_table(
    table_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_roles(UserRole.admin)),
):
    deleted = delete_table(db, table_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Table not found")