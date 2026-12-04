"""
tickets.py — All ticket-related API routes

This file is an APIRouter — a mini-application that holds a group of related routes.
The main app (main.py) will include this router with a prefix of "/api".

ROUTE SUMMARY:
    POST   /api/tickets                    → Create a new ticket
    GET    /api/tickets                    → List tickets (with filtering + search)
    GET    /api/tickets/{ticket_id}        → Get one ticket with all its notes
    PATCH  /api/tickets/{ticket_id}        → Update status / priority / assigned_to
    POST   /api/tickets/{ticket_id}/notes  → Add an internal note to a ticket
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from datetime import datetime, timezone

from .database import get_db
from . import models, schemas

# ---------------------------------------------------------------------------
# Router setup
# ---------------------------------------------------------------------------
# tags=["Tickets"] → groups all these routes under a "Tickets" section in /docs
router = APIRouter(tags=["Tickets"])


# ---------------------------------------------------------------------------
# HELPER — generate the next ticket ID
# ---------------------------------------------------------------------------
def generate_ticket_id(db: Session) -> str:
    """
    Generates sequential IDs like TKT-001, TKT-002, TKT-003 ...

    HOW IT WORKS:
        1. Count how many tickets already exist in the DB
        2. Next ID = count + 1
        3. Zero-pad to 3 digits with zfill(3): 1 → "001", 42 → "042"

    WHY NOT USE THE INTEGER `id` DIRECTLY?
        The raw DB id is an implementation detail — it leaks information
        (a competitor can see you only have 3 tickets if TKT-003 is new).
        A formatted ID is cleaner and more professional.

    NOTE: For a high-concurrency production system you'd use a DB sequence
    or UUID. For this project, this approach is perfectly fine.
    """
    count = db.query(models.Ticket).count()
    return f"TKT-{str(count + 1).zfill(3)}"


# ---------------------------------------------------------------------------
# 1. POST /api/tickets — Create a new ticket
# ---------------------------------------------------------------------------
@router.post(
    "/tickets",
    response_model=schemas.TicketCreatedResponse,
    status_code=status.HTTP_201_CREATED,  # 201 = Created (more correct than 200 for POST)
    summary="Create a new support ticket",
)
def create_ticket(
    payload: schemas.TicketCreate,  # Pydantic validates the request body automatically
    db: Session = Depends(get_db),  # FastAPI injects the DB session automatically
):
    """
    Creates a new support ticket.

    FastAPI + Pydantic handle all of this automatically BEFORE your code runs:
        - Parses the JSON request body
        - Validates required fields are present
        - Validates email format
        - Validates priority is one of the allowed values
        - Returns a 422 Unprocessable Entity error if anything is wrong

    Your code only runs if validation passes.
    """
    ticket_id = generate_ticket_id(db)

    # Create the SQLAlchemy model instance
    # **payload.model_dump() unpacks the Pydantic model into a dict of field=value pairs
    # which SQLAlchemy uses to populate the model's columns
    new_ticket = models.Ticket(
        ticket_id=ticket_id,
        **payload.model_dump()
    )

    db.add(new_ticket)      # stage the new ticket (not saved yet)
    db.commit()             # save to database permanently
    db.refresh(new_ticket)  # reload from DB to get server-generated values (timestamps)

    return new_ticket


# ---------------------------------------------------------------------------
# 2. GET /api/tickets — List all tickets (with optional filtering + search)
# ---------------------------------------------------------------------------
@router.get(
    "/tickets",
    response_model=list[schemas.TicketSummary],
    summary="List all tickets with optional filtering and search",
)
def list_tickets(
    # Query parameters — all optional, all have defaults
    # Usage: GET /api/tickets?status=Open&priority=High&search=priya
    status:   str | None = Query(default=None, description="Filter by status: Open, In Progress, Closed"),
    priority: str | None = Query(default=None, description="Filter by priority: Low, Medium, High, Critical"),
    search:   str | None = Query(default=None, description="Search by customer name, email, or subject"),
    db: Session = Depends(get_db),
):
    """
    Returns a list of tickets. Supports:
        - Status filter:   ?status=Open
        - Priority filter: ?priority=Critical
        - Search:          ?search=priya  (searches name, email, subject)
        - Combined:        ?status=Open&priority=High&search=login

    Returns tickets sorted by created_at descending (newest first).
    """
    # Start with a base query — no filters yet
    query = db.query(models.Ticket)

    # Conditionally apply filters — each filter only added if the param was provided
    if status:
        query = query.filter(models.Ticket.status == status)

    if priority:
        query = query.filter(models.Ticket.priority == priority)

    if search:
        # ilike = case-insensitive LIKE
        # % is a wildcard — matches any characters before/after the search term
        # or_() → matches if ANY of these conditions is true
        search_term = f"%{search}%"
        query = query.filter(
            or_(
                models.Ticket.employee_name.ilike(search_term),
                models.Ticket.employee_email.ilike(search_term),
                models.Ticket.subject.ilike(search_term),
            )
        )


    # Order newest first, then execute the query
    tickets = query.order_by(models.Ticket.created_at.desc()).all()
    return tickets


# ---------------------------------------------------------------------------
# 3. GET /api/tickets/{ticket_id} — Get one ticket with its notes
# ---------------------------------------------------------------------------
@router.get(
    "/tickets/{ticket_id}",
    response_model=schemas.TicketDetail,
    summary="Get a single ticket with all its notes",
)
def get_ticket(
    ticket_id: str,  # FastAPI extracts this from the URL automatically
    db: Session = Depends(get_db),
):
    """
    Returns full ticket detail including all internal notes.

    If the ticket doesn't exist, returns 404 Not Found.
    Notes are included automatically via the SQLAlchemy relationship.
    """
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.ticket_id == ticket_id)
        .first()  # .first() returns None if not found (vs .one() which raises an error)
    )

    if not ticket:
        # HTTPException → FastAPI converts this to a proper JSON error response:
        # { "detail": "Ticket TKT-999 not found" }
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket {ticket_id} not found",
        )

    return ticket


# ---------------------------------------------------------------------------
# 4. PATCH /api/tickets/{ticket_id} — Update a ticket
# ---------------------------------------------------------------------------
@router.patch(
    "/tickets/{ticket_id}",
    response_model=schemas.UpdateResponse,
    summary="Update ticket status, priority, or assigned agent",
)
def update_ticket(
    ticket_id: str,
    payload: schemas.TicketUpdate,
    db: Session = Depends(get_db),
):
    """
    Partially updates a ticket. Only sends the fields you want to change.

    Examples:
        { "status": "Closed" }                        → only closes the ticket
        { "priority": "Critical", "assigned_to": "x" } → escalate and assign
        { "status": "In Progress", "assigned_to": "y" } → assign and start

    PATCH (not PUT) because we update only provided fields — not the whole record.
    """
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.ticket_id == ticket_id)
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket {ticket_id} not found",
        )

    # model_dump(exclude_unset=True) → returns ONLY the fields the client actually sent
    # If client sent { "status": "Closed" }, this gives {"status": "Closed"}
    # NOT {"status": "Closed", "priority": None, "assigned_to": None}
    # This prevents accidentally overwriting fields with None
    updates = payload.model_dump(exclude_unset=True)

    if not updates:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update",
        )

    # Apply each update to the SQLAlchemy model object
    for field, value in updates.items():
        setattr(ticket, field, value)  # same as: ticket.status = "Closed"

    # Manually update the timestamp (onupdate in the model handles this too,
    # but being explicit here makes the behavior clear)
    ticket.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(ticket)

    return {"success": True, "updated_at": ticket.updated_at}


# ---------------------------------------------------------------------------
# 5. POST /api/tickets/{ticket_id}/notes — Add a note to a ticket
# ---------------------------------------------------------------------------
@router.post(
    "/tickets/{ticket_id}/notes",
    response_model=schemas.NoteOut,
    status_code=status.HTTP_201_CREATED,
    summary="Add an internal note to a ticket",
)
def add_note(
    ticket_id: str,
    payload: schemas.NoteCreate,
    db: Session = Depends(get_db),
):
    """
    Adds an internal agent note to a ticket.

    Notes are not customer-facing — they're for agent collaboration:
    - "Escalated to engineering team"
    - "Customer called, issue confirmed"
    - "Waiting for customer to respond"

    Returns 404 if the ticket doesn't exist.
    Returns the newly created note object.
    """
    # Verify the parent ticket exists before creating the note
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.ticket_id == ticket_id)
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket {ticket_id} not found — cannot add note",
        )

    new_note = models.Note(
        ticket_id=ticket_id,
        **payload.model_dump()
    )

    db.add(new_note)
    db.commit()
    db.refresh(new_note)

    return new_note


# ---------------------------------------------------------------------------
# 6. DELETE /api/tickets/{ticket_id} — Delete a ticket and all its notes
# ---------------------------------------------------------------------------
@router.delete(
    "/tickets/{ticket_id}",
    status_code=status.HTTP_204_NO_CONTENT,
    summary="Permanently delete a ticket and all its notes",
)
def delete_ticket(
    ticket_id: str,
    db: Session = Depends(get_db),
):
    """
    Permanently deletes a ticket and all associated notes.
    This action cannot be undone.
    Returns 204 No Content on success (no body — standard for DELETE).
    Returns 404 if the ticket doesn't exist.
    """
    ticket = (
        db.query(models.Ticket)
        .filter(models.Ticket.ticket_id == ticket_id)
        .first()
    )

    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket {ticket_id} not found",
        )

    db.delete(ticket)   # cascade in the model deletes notes automatically
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
