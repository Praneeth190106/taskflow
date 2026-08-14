from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from . import models
from .database import engine
from .routers import tasks

models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="TaskFlow API",
    description="A full-stack CRUD API for task management",
    version="1.0.0",
)

app.mount("/static", StaticFiles(directory="frontend"), name="static")

app.include_router(tasks.router)

@app.get("/", response_class=FileResponse)
def root():
    return FileResponse("frontend/index.html")

@app.get("/health")
def health_check():
    return {"status": "healthy"}