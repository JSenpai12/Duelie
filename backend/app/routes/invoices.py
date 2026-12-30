import os 
from datetime import date as Date
from uuid import UUID
from fastapi import HTTPException
from pydantic import BaseModel

from fastapi import APIRouter, Depends
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.auth import current_user_id
from app.database import get_db

router = APIRouter()

QUERY = text("""
select i.id, i.number, i.client_id as client,
  i.issue_date as issue, i.due_date as due, i.notes, i.draft, i.awaiting,
  coalesce(i.last_contact::text, '') as contact,
  coalesce(i.next_follow_up::text, '') as "next",
  coalesce((select json_agg(json_build_object(
      'description', t.description, 'quantity', t.quantity, 'price', t.price)
      order by t.position)
    from invoice_items t where t.invoice_id = i.id), '[]'::json) as items,
  coalesce((select json_agg(json_build_object(
      'date', p.paid_on, 'amount', p.amount) order by p.paid_on)
    from payments p where p.invoice_id = i.id), '[]'::json) as payments
from invoices i
""")

@router.get("/invoices")
def list_invoices(db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    return [dict(row) for row in db.execute(text(QUERY.text + " where i.user_id = :user_id"), {"user_id": user_id}).mappings()]

class Item(BaseModel):
    description: str
    quantity: float
    price: float

class Payment(BaseModel):
    date: Date
    amount: float

class InvoiceIn(BaseModel):
    id: UUID
    number: str
    client: UUID
    issue: Date
    due: Date
    notes: str = ""
    draft: bool = False
    awaiting: bool = False
    contact: str = ""
    next: str = ""
    items: list[Item]
    payments: list[Payment] = []

@router.post("/invoices")
def save_invoice(inv: InvoiceIn, db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    owned = db.execute(text("select 1 from clients where id = :id and user_id = :user_id"),
                       {"id": inv.client, "user_id": user_id}).first()
    if not owned:
        raise HTTPException(404, "Client not found")
    saved = db.execute(text("""
        insert into invoices as i (id, user_id, client_id, number, issue_date, due_date,
          notes, draft, awaiting, last_contact, next_follow_up)
        values (:id, :user_id, :client, :number, :issue, :due, :notes, :draft, :awaiting,
          cast(nullif(:contact, '') as date), cast(nullif(:next, '') as date))
        on conflict (id) do update set client_id = excluded.client_id,
          number = excluded.number, issue_date = excluded.issue_date,
          due_date = excluded.due_date, notes = excluded.notes, draft = excluded.draft,
          awaiting = excluded.awaiting, last_contact = excluded.last_contact,
          next_follow_up = excluded.next_follow_up
        where i.user_id = excluded.user_id
        returning id
    """), {**inv.model_dump(exclude={"items", "payments"}),
           "user_id": user_id}).first()
    if not saved:
        raise HTTPException(404, "Invoice not found")

    db.execute(text("delete from invoice_items where invoice_id = :id"), {"id": inv.id})
    db.execute(text("delete from payments where invoice_id = :id"), {"id": inv.id})
    for n, item in enumerate(inv.items, 1):
        db.execute(text("""insert into invoice_items (invoice_id, position, description, quantity, price)
            values (:invoice_id, :position, :description, :quantity, :price)"""),
            {**item.model_dump(), "invoice_id": inv.id, "position": n})
    for p in inv.payments:
        db.execute(text("""insert into payments (invoice_id, paid_on, amount)
            values (:invoice_id, :date, :amount)"""), {**p.model_dump(), "invoice_id": inv.id})
    db.commit()
    return {"id": inv.id}

@router.delete("/invoices/{invoice_id}", status_code=204)
def delete_invoice(invoice_id: UUID, db: Session = Depends(get_db), user_id: str = Depends(current_user_id)):
    deleted = db.execute(
        text("delete from invoices where id = :id and user_id = :user_id returning id"),
        {"id": invoice_id, "user_id": user_id},
    ).first()
    if not deleted:
        raise HTTPException(404, "Invoice not found")
    db.commit()
