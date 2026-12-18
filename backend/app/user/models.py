from sqlalchemy import Column, String, Integer
from app.utils.db import Base

class UserModel(Base):
    __tablename__ = "users_tables"
    
    id = Column(Integer, primary_key=True)
    name = Column(String)
    username = Column(String, nullable=False)
    has_password = Column(String, nullable=False)
    email = Column(String)