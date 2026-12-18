from fastapi import APIRouter, Depends, status
from app.todos import controller
from app.todos.dtos import TodosSchema, TodosResponseSchema
from app.utils.db import get_db
from typing import List 
from sqlalchemy.orm import Session
from app.user.models import UserModel
from app.utils.helpers import is_authenticated

todos_routes = APIRouter(prefix='/todos')

@todos_routes.post('/create', response_model=TodosResponseSchema, status_code=status.HTTP_201_CREATED)
def create_todo(body: TodosSchema, db:Session = Depends(get_db), user: UserModel = Depends(is_authenticated)):
    return controller.create_todo(body, db, user) 

@todos_routes.get('/all', response_model=List[TodosResponseSchema], status_code=status.HTTP_200_OK)
def get_all_todo(db:Session = Depends(get_db), user: UserModel = Depends(is_authenticated)):
    return controller.get_todo(db, user) 

@todos_routes.get('/one_todo/{todo_id}', response_model=TodosResponseSchema, status_code=status.HTTP_200_OK)
def get_one_todo(todo_id: int, db:Session = Depends(get_db), user: UserModel = Depends(is_authenticated)):
    return controller.get_one_todo(todo_id, db, user)

@todos_routes.put('/update_todo/{todo_id}', response_model=TodosResponseSchema, status_code=status.HTTP_201_CREATED)
def update_todo(body:TodosSchema, todo_id: int, db:Session = Depends(get_db), user: UserModel = Depends(is_authenticated)):
    return controller.update_todo(body, todo_id,  db, user)


@todos_routes.delete('/delete_todo/{todo_id}', response_model=None, status_code=status.HTTP_204_NO_CONTENT)
def delete_todo(todo_id: int, db:Session = Depends(get_db), user: UserModel = Depends(is_authenticated)):
    return controller.delete_todo(todo_id, db, user)
