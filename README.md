# TaskFlow

TaskFlow is a full-stack task management application built with **FastAPI**, **SQLAlchemy**, **PostgreSQL**, and a **vanilla JS frontend** — all orchestrated with Docker Compose.

## Features

- ⚡ **FastAPI** backend with automatic interactive API docs (`/docs`)
- 🎨 **Premium dark-mode UI** — glassmorphism design, smooth animations
- ✅ Create, read, update, delete tasks (full CRUD)
- 🔍 Filter tasks by All / Active / Completed
- 🐘 **PostgreSQL** persistent storage via SQLAlchemy ORM
- 🐳 **Docker Compose** — single command to run everything

---

## Project Structure

```
taskflow/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app — mounts frontend & API routes
│   ├── database.py      # SQLAlchemy engine & session
│   ├── models.py        # Task database model
│   ├── schemas.py       # Pydantic request/response schemas
│   ├── crud.py          # Database CRUD operations
│   └── routers/
│       └── tasks.py     # /tasks endpoints
├── frontend/
│   ├── index.html       # Single-page task manager UI
│   ├── style.css        # Premium dark-mode styles
│   └── app.js           # Vanilla JS — all API calls & UI logic
├── .env                 # Environment variables (not committed)
├── .env.example         # Template — copy to .env to get started
├── Dockerfile           # Builds the Python + frontend image
├── docker-compose.yml   # Runs api + db containers
└── requirements.txt     # Python dependencies
```

---

## Quick Start (Docker — Recommended)

### 1. Copy the env file
```bash
cp .env.example .env
```

### 2. Start everything
```bash
docker compose up --build -d
```

### 3. Open the app

| URL | What you see |
|-----|-------------|
| http://localhost:8000 | 🎨 **Task Manager UI** |
| http://localhost:8000/docs | 📖 Interactive API Docs |
| http://localhost:8000/health | ✅ Health check |

### 4. Stop everything
```bash
docker compose down
```

---

## Running Locally (Without Docker)

### 1. Create and activate a virtual environment
```bash
python3 -m venv venv
source venv/bin/activate        # Linux/macOS
# venv\Scripts\activate.bat     # Windows
```

### 2. Install dependencies
```bash
pip install -r requirements.txt
```

### 3. Set up environment
```bash
cp .env.example .env
# Edit .env and set DATABASE_URL to your local PostgreSQL or SQLite:
# DATABASE_URL=sqlite:///./taskflow.db
```

### 4. Run the server
```bash
uvicorn app.main:app --reload
```

The app will be available at **http://localhost:8000**.

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/tasks` | List all tasks |
| `POST` | `/tasks/` | Create a new task |
| `GET` | `/tasks/{id}` | Get a specific task |
| `PUT` | `/tasks/{id}` | Update a task |
| `DELETE` | `/tasks/{id}` | Delete a task |
| `GET` | `/health` | Health check |
