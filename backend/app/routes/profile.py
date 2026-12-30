from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import current_user_id
from app.database import get_db

router = APIRouter()

class Profile(BaseModel):
    name: str
    email: str
    currency: str
    region: str
    terms: int = Field(ge=0, le=365)
    interval: int = Field(ge=1, le=365)
    tone: str

@router.get("/profile")
def get_profile(db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    row = db.execute(text("""
        select name, email, currency, region, terms,
          follow_up_interval as "interval", tone
        from profiles where id = :id
    """), {"id": user_id}).mappings().first()
    return dict(row) if row else None

@router.put("/profile")
def save_profile(p: Profile, db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    db.execute(text("""
        insert into profiles (id, name, email, currency, region, terms, follow_up_interval, tone)
        values (:id, :name, :email, :currency, :region, :terms, :interval, :tone)
        on conflict (id) do update set name = excluded.name, email = excluded.email,
          currency = excluded.currency, region = excluded.region, terms = excluded.terms,
          follow_up_interval = excluded.follow_up_interval, tone = excluded.tone
    """), {**p.model_dump(), "id": user_id})
    db.commit()
    return p
