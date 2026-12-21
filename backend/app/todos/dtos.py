from typing import List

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


class TodoCountsSchema(BaseModel):
    total: int
    open: int
    done: int


class PaginatedTodosResponseSchema(BaseModel):
    items: List[TodosResponseSchema]
    total: int
    page: int
    limit: int
    total_pages: int
    counts: TodoCountsSchema