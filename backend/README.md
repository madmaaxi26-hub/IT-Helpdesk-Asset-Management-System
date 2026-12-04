# IT Helpdesk & Asset Management System — Backend

FastAPI backend application for the **Internal IT Helpdesk & Asset Management System**.

## Tech Stack
- **Framework**: FastAPI (Python)
- **ORM**: SQLAlchemy
- **Validation**: Pydantic
- **Database**: SQLite (`support.db`)
- **Server**: Uvicorn

## Features & Modules
- **Helpdesk Router** (`app/tickets.py`): CRUD operations for employee IT support tickets and internal resolution notes.
- **Asset & Employee Router** (`app/assets.py`): CRUD operations for Hardware Assets, Employees Directory, and Network Information.
- **Database Initializer** (`init_db.py`): Table creation and sample data seeding for all 4 modules.

## Running Locally

```bash
# Install dependencies
pip install -r requirements.txt

# Initialize database & seed sample data
python init_db.py

# Start FastAPI server
python -m uvicorn app.main:app --reload --port 8000
```

Interactive OpenAPI Documentation: [http://localhost:8000/docs](http://localhost:8000/docs)
