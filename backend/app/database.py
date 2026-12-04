"""
database.py — Database engine, session factory, and Base class

This file is the single place where your app connects to the database.
Everything else (models, routes) imports from here.

KEY CONCEPTS IN THIS FILE:
    Engine  → the actual connection to your DB file/server
    Session → a temporary "workspace" for reading/writing data.
              Think of it like a shopping cart — you add/change things,
              then commit() to make it permanent, or rollback() to cancel.
    Base    → the parent class all your models inherit from.
              When you call Base.metadata.create_all(), SQLAlchemy reads
              every model that inherits from Base and creates its table.
"""

import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.orm import declarative_base as DeclarativeBase


# ---------------------------------------------------------------------------
# DATABASE URL
# ---------------------------------------------------------------------------
# SQLAlchemy uses a URL string to know WHAT database to connect to and HOW.
#
# Format:
#   dialect+driver://user:password@host:port/database_name
#
# SQLite (local development):
#   "sqlite:///./support.db"
#       sqlite://         → dialect is SQLite
#       ///               → relative path (3 slashes = relative, 4 = absolute)
#       ./support.db      → file named support.db in the current directory
#
# PostgreSQL (Railway production):
#   "postgresql://user:password@host:5432/dbname"
#   Railway gives you this exact string as an environment variable.
#
# We read DATABASE_URL from the environment first.
# If it's not set (local dev), we fall back to SQLite.
# This single line is what lets the same codebase work locally AND on Railway.

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./support.db")

# Railway sometimes provides the Postgres URL with the prefix "postgres://"
# but SQLAlchemy requires "postgresql://". This fixes it automatically.
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)


# ---------------------------------------------------------------------------
# ENGINE
# ---------------------------------------------------------------------------
# The engine is your app's connection to the database.
# SQLAlchemy uses it to send SQL under the hood.
#
# connect_args={"check_same_thread": False}
#   → SQLite-only setting. SQLite normally blocks access from multiple threads.
#     FastAPI uses async workers (multiple threads), so we need to disable this check.
#     This argument is IGNORED by PostgreSQL — safe to leave in for both environments.

if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
    )
else:
    # PostgreSQL on Railway — no special connect_args needed
    engine = create_engine(DATABASE_URL)


# ---------------------------------------------------------------------------
# SESSION FACTORY
# ---------------------------------------------------------------------------
# SessionLocal is a class (a factory) that creates new Session objects.
# Every API request gets its own session — opened at the start,
# closed at the end. This is the standard pattern.
#
# autocommit=False → you must explicitly call session.commit() to save changes.
#                    This gives you control — if something fails mid-request,
#                    you can rollback() instead of saving broken data.
# autoflush=False  → SQLAlchemy won't automatically send pending changes to the DB
#                    before a query. We control this manually for clarity.
# bind=engine      → tells sessions which database engine to use.

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


# ---------------------------------------------------------------------------
# BASE CLASS
# ---------------------------------------------------------------------------
# All your models (Ticket, Note) will inherit from this Base class.
# Base keeps a registry of every model — so when you call
# Base.metadata.create_all(engine), it knows which tables to create.

Base = DeclarativeBase()


# ---------------------------------------------------------------------------
# DEPENDENCY — get_db()
# ---------------------------------------------------------------------------
# This is a FastAPI "dependency" — a function FastAPI calls automatically
# for every route that needs a database session.
#
# The "yield" makes it a generator:
#   1. Code BEFORE yield runs first → opens the session
#   2. FastAPI injects the session into your route function
#   3. Your route does its work
#   4. Code AFTER yield runs last → always closes the session, even if there's an error
#
# Usage in a FastAPI route:
#   from .database import get_db
#   from sqlalchemy.orm import Session
#   from fastapi import Depends
#
#   @app.get("/tickets")
#   def list_tickets(db: Session = Depends(get_db)):
#       return db.query(Ticket).all()
#
# FastAPI sees "Depends(get_db)" and automatically:
#   - calls get_db()
#   - passes the yielded session as `db`
#   - closes the session when the request finishes

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
