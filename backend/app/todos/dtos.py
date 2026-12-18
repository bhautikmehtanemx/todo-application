from pydantic import BaseModel

class TodosSchema(BaseModel):
    title: str
    description: str
    is_completed: bool = False

    
class TodosResponseSchema(BaseModel):
    id: int
    title: str
    description: str
    is_completed: bool
    user_id: int | None = 0