from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import clients, invoices
from app.routes import profile


app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8443"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(clients.router)
app.include_router(invoices.router)
app.include_router(profile.router)

