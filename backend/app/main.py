"""
main.py - FastAPI application entry point

This is the file that starts the entire backend. It creates the FastAPI app, configures middleware, and registers all routes.

Run it locally with - uvicorn app.main:app --reload --port 8000

Then open:
    http://localhost:8000/docs    → Interactive API documentation (Swagger UI)
    http://localhost:8000/redoc  → Alternative API documentation (ReDoc)
    http://localhost:8000/       → Health check
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from .database import engine, Base
from .tickets import router as tickets_router
from .assets import router as assets_router



# ---------------------------------------------------------------------------
# Lifespan — startup and shutdown logic
# ---------------------------------------------------------------------------
# The lifespan function replaces the old @app.on_event("startup") pattern.
# Code BEFORE yield runs when the server starts.
# Code AFTER yield runs when the server shuts down.
#
# Here we create all DB tables on startup if they don't exist.
# This means even if someone skips running init_db.py, the tables will exist.
# (Seed data won't be there, but the app won't crash.)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    print("Starting Support System API...")
    Base.metadata.create_all(bind=engine)
    print("Database tables verified.")
    yield
    # Shutdown
    print("Shutting down Support System API.")


# ---------------------------------------------------------------------------
# FastAPI app instance
# ---------------------------------------------------------------------------
app = FastAPI(
    title="IT Helpdesk & Asset Management System",
    description=(
        "Internal IT Helpdesk & Asset Management System "
        "built with FastAPI, SQLAlchemy, React, and SQLite. "
        "Supports employee IT ticket management, hardware asset tracking, "
        "employee directory, and network IP/MAC mapping."
    ),
    version="1.0.0",
    lifespan=lifespan,

    # docs_url and redoc_url control where the auto-docs are served
    docs_url="/docs",
    redoc_url="/redoc",
)


# ---------------------------------------------------------------------------
# CORS Middleware
# ---------------------------------------------------------------------------
# CORS = Cross-Origin Resource Sharing
#
# WHAT IS IT?
#   Browsers block JavaScript from calling a different domain/port than the
#   page it's on. Your React app runs on localhost:5173 (or :3000).
#   Your FastAPI runs on localhost:8000. Different ports = different "origin".
#   Without CORS configured, the browser blocks every API call.
#
# HOW IT WORKS:
#   The browser sends a "preflight" OPTIONS request asking:
#   "Is localhost:8000 willing to talk to localhost:5173?"
#   FastAPI reads this middleware and responds: "Yes, here are the rules."
#   The browser then allows the actual request through.
#
# allow_origins → which frontends are allowed to call this API
# allow_methods → which HTTP methods are allowed
# allow_headers → which request headers are allowed
#
# IN PRODUCTION:
#   Replace "*" and localhost URLs with your actual Railway frontend URL.
#   e.g. "https://your-app.up.railway.app"
#   Never use allow_origins=["*"] in production — it allows ANY website to
#   call your API, which is a security risk.

origins = [
    "http://localhost:3000",    # React default port (Create React App)
    "http://localhost:5173",    # React default port (Vite — what we'll use)
    "http://localhost:5174",    # Vite alternate port (if 5173 is busy)
    "http://127.0.0.1:5173",
    "https://supportdesk.up.railway.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------------------------------------------------------------------------
# Register routers
# ---------------------------------------------------------------------------
# Including the tickets router with prefix="/api" means all routes in
# tickets.py automatically get /api prepended:
#   /tickets → /api/tickets
#   /tickets/{id} → /api/tickets/{id}

app.include_router(tickets_router, prefix="/api")
app.include_router(assets_router, prefix="/api")



# ---------------------------------------------------------------------------
# Root health check
# ---------------------------------------------------------------------------
# A simple endpoint to confirm the server is running.
# Railway and monitoring tools use this to check if the app is alive.

@app.get("/", tags=["Health"])
def health_check():
    return {
        "status": "online",
        "app": "IT Helpdesk & Asset Management System",
        "version": "1.0.0",
        "docs": "/docs",
    }

