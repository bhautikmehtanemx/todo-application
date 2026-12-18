from app.utils.db import Base, engine
from fastapi import FastAPI
from app.user.router import user_routes
from app.todos.router import todos_routes
from fastapi.middleware.cors import CORSMiddleware
# from app.activity_logs.models import ActivityLogModel

Base.metadata.create_all(engine)
app = FastAPI(title="Todos App")
app.include_router(user_routes)
app.include_router(todos_routes)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://todo-frontend-32pf.onrender.com"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)