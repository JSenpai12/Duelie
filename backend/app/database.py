import os
from sqlalchemy import create_engine # Connect to database
from sqlalchemy.orm import sessionmaker # Prepares database sessions

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True) # Creates a database connection
SessionLocal = sessionmaker(bind=engine) # Creates sessions that let FastAPI talk to the database

def get_db():
    with SessionLocal() as db: # Opens a database session
        yield db # Gives the session to FastAPI
