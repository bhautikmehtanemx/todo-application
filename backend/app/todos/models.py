from sqlalchemy import Column, String, Integer, Boolean, ForeignKey
from app.utils.db import Base

class TodosModel(Base):
    __tablename__ = "todos_tables"
    
    id = Column(Integer, primary_key=True)
    title = Column(String)
    description = Column(String, nullable=False)
    is_completed = Column(Boolean, default=False)
    user_id = Column(Integer, ForeignKey("users_tables.id", ondelete="CASCADE"))