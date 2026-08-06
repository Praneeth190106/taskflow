# TaskFlow API

TaskFlow is a RESTful task management CRUD backend built with FastAPI, SQLAlchemy, and PostgreSQL.

## Features

- **FastAPI** framework with automatic interactive API documentation (`/docs`).
- **SQLAlchemy ORM** models & Pydantic schemas.
- **PostgreSQL** database backend.
- **Docker & Docker Compose** setup for single-command deployment.

---

## Project Structure

```
taskflow/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app entry point & routes
│   ├── database.py      # SQLAlchemy connection & session configuration
│   ├── models.py        # Database models (Task)
│   ├── schemas.py       # Pydantic validation schemas
│   ├── crud.py          # Database queries & CRUD operations
│   └── routers/
│       ├── __init__.py
│       └── tasks.py     # Task endpoints (/tasks)
├── .env                 # Environment variables
├── .env.example         # Example environment variables template
├── Dockerfile           # Docker container specification
├── docker-compose.yml   # Multi-container Docker compose definition
├── requirements.txt     # Python dependencies
└── README.md
```

---

## Running with Docker Compose (Recommended)

1. Start all services:
   ```bash
   docker compose up --build
   ```

2. Access the application:
   - **API Root:** [http://localhost:8000](http://localhost:8000)
   - **Interactive Docs:** [http://localhost:8000/docs](http://localhost:8000/docs)
   - **Health Check:** [http://localhost:8000/health](http://localhost:8000/health)

3. Stop services:
   ```bash
   docker compose down
   ```

---

## Running Locally without Docker

1. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Ensure PostgreSQL is running locally or set SQLite in `.env`:
   ```bash
   # In .env:
   DATABASE_URL=sqlite:///./taskflow.db
   ```

4. Start the server:
   ```bash
   uvicorn app.main:app --reload
   ```
