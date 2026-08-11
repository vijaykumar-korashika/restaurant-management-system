# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.database import Base, engine
from app import models
from app.routers import auth_router, menu_router, order_router, table_router

app = FastAPI(title="Restaurant Management System")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    Base.metadata.create_all(bind=engine)

app.include_router(auth_router)
app.include_router(menu_router)
app.include_router(order_router)
app.include_router(table_router)


@app.get("/")
def root():
    return {"message": "Restaurant Management System API running"}