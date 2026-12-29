import os
from uuid import UUID
from pydantic import BaseModel

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import current_user_id
from app.database import get_db

router = APIRouter()

@router.get("/clients")
def list_clients(db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    rows = db.execute(text("SELECT * FROM clients WHERE user_id = :user_id"), {"user_id": user_id}).mappings().all()
    return [dict(row) for row in rows]

class ClientIn(BaseModel):
    id: UUID
    name: str
    company: str = ""
    email: str
    color: str

@router.post("/clients", status_code=201)
def create_client(client: ClientIn, db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    db.execute(text("""
        insert into clients (id, user_id, name, company, email, color)
        values (:id, :user_id, :name, :company, :email, :color)
    """), {**client.model_dump(), "user_id": user_id})
    db.commit()
    return client
