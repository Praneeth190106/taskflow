from fastapi import FastAPI
from . import models
from .database import engine
from .routers import tasks

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskFlow API",
    description="A full-stack CRUD API for task management",
    version="1.0.0",
)

app.include_router(tasks.router)

@app.get("/")
def root():
    return {"message": "TaskFlow API is running", "docs": "/docs"}

@app.get("/health")
def health_check():
    return {"status": "healthy"}
