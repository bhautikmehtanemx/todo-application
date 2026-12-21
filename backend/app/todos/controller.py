from app.todos.dtos import TodosSchema
from sqlalchemy.orm import Session
from app.todos.models import TodosModel
from fastapi import HTTPException
from app.user.models import UserModel
from app.activity_logs.service import create_activity_log

def create_todo(body: TodosSchema, db: Session, user: UserModel):
    try:
        data = body.model_dump()
        new_todo = TodosModel(title = data["title"], description = data["description"], is_completed = data["is_completed"], user_id= user.id)
        
        db.add(new_todo)
        db.flush()
        
        create_activity_log(
            db=db,
            user_id=user.id,
            action="TODO_CREATED",
            entity_type="TODO",
            entity_id=new_todo.id,
            description="Created a new todo",
            new_values={
                "title": new_todo.title,
                "description": new_todo.description,
                "is_completed": new_todo.is_completed
            }
        )
        db.commit()
        db.refresh(new_todo)
        return new_todo
    except Exception:
        db.rollback()
        raise

def get_todo(db: Session, user: UserModel, page: int = 1, limit: int = 10, status_filter: str = "all"):
    base_query = db.query(TodosModel).filter(TodosModel.user_id == user.id)

    done_count = base_query.filter(TodosModel.is_completed.is_(True)).count()
    total_count = base_query.count()
    counts = {
        "total": total_count,
        "open": total_count - done_count,
        "done": done_count,
    }

    query = base_query
    if status_filter == "open":
        query = query.filter(TodosModel.is_completed.is_(False))
    elif status_filter == "done":
        query = query.filter(TodosModel.is_completed.is_(True))

    total = query.count()
    total_pages = (total + limit - 1) // limit if total else 0
    items = (
        query.order_by(TodosModel.id.desc())
        .offset((page - 1) * limit)
        .limit(limit)
        .all()
    )

    return {
        "items": items,
        "total": total,
        "page": page,
        "limit": limit,
        "total_pages": total_pages,
        "counts": counts,
    }

def get_one_todo(todo_id: int, db: Session, user: UserModel):
    one_todo = db.query(TodosModel).filter(
        TodosModel.id == todo_id,
        TodosModel.user_id == user.id
    ).first()
    if not one_todo:
        raise HTTPException(404, detail='Todos id is incorrect')
    return  one_todo


def update_todo(body: TodosSchema, todo_id: int, db: Session, user: UserModel):
    one_todo = db.query(TodosModel).filter(
        TodosModel.id == todo_id,
        TodosModel.user_id == user.id
    ).first()
    if not one_todo:
        raise HTTPException(404, detail='Todos id is incorrect')
   
    try:
        data = body.model_dump()
        old_values = {
            "title": one_todo.title,
            "description": one_todo.description,
            "is_completed": one_todo.is_completed
        }
        for field, value in data.items():
            setattr(one_todo, field, value)
        
        new_values = {
            "title": one_todo.title,
            "description": one_todo.description,
            "is_completed": one_todo.is_completed
        }
        # Identify fields that actually changed
        changed_old_values = {
            key: value
            for key, value in old_values.items()
            if value != new_values[key]
        }
        changed_new_values = {
            key: new_values[key]
            for key in changed_old_values
        }
        if changed_old_values:
            if (old_values["is_completed"] != new_values["is_completed"]):
                if new_values["is_completed"]:
                    action = "TODO_COMPLETED"
                    description = "Marked todo as completed"
                else:
                    action = "TODO_REOPENED"
                    description = "Reopened a completed todo"
            else:
                action = "TODO_UPDATED"
                description = "Updated an existing todo"

            create_activity_log(
                db=db,
                user_id=user.id,
                action=action,
                entity_type="TODO",
                entity_id=one_todo.id,
                description=description,
                old_values=changed_old_values,
                new_values=changed_new_values
            )
        db.commit()
        db.refresh(one_todo)
        return one_todo
    except Exception:
       db.rollback()


def delete_todo(todo_id: int, db: Session, user: UserModel):
    one_todo = db.query(TodosModel).filter(
        TodosModel.id == todo_id,
        TodosModel.user_id == user.id
    ).first()
    if not one_todo:
        raise HTTPException(404, detail='Todos id is incorrect')
    try:
        old_values = {
            "title": one_todo.title,
            "description": one_todo.description,
            "is_completed": one_todo.is_completed
        }
        create_activity_log(
            db=db,
            user_id=user.id,
            action="TODO_DELETED",
            entity_type="TODO",
            entity_id=one_todo.id,
            description="Deleted a todo",
            old_values=old_values
        )
        db.delete(one_todo)
        db.commit()
        return None
    except Exception:
        db.rollback()
        raise