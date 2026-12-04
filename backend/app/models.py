"""
models.py — SQLAlchemy database models

This file defines the structure of your database tables as Python classes.
SQLAlchemy maps each class → a table, and each class attribute → a column.
You never write raw SQL CREATE TABLE statements — SQLAlchemy handles that.
"""

from sqlalchemy import (
    Column,
    Integer,
    String,
    Text,
    DateTime,
    ForeignKey,
)
from sqlalchemy.orm import relationship
from datetime import datetime, timezone
from .database import Base  # Base comes from database.py (defined next)


# ---------------------------------------------------------------------------
# Helper — a single source of truth for the current UTC time
# Used as the default for all timestamp columns
# ---------------------------------------------------------------------------
def utcnow():
    return datetime.now(timezone.utc)


# ---------------------------------------------------------------------------
# TICKETS TABLE
# ---------------------------------------------------------------------------
class Ticket(Base):
    """
    Represents a single support ticket.

    Relationships:
        - One Ticket → Many Notes  (one-to-many)
          Access via:  ticket.notes  (returns a list of Note objects)
    """

    __tablename__ = "tickets"  # this is the actual table name in SQLite/Postgres

    # --- Primary Key ---
    id = Column(Integer, primary_key=True, index=True)
    # autoincrement is True by default for Integer PKs in SQLAlchemy

    # --- Human-readable unique ID (e.g. TKT-001) ---
    # unique=True  → database enforces no duplicates
    # index=True   → database builds an index for fast lookups by this column
    ticket_id = Column(String, unique=True, index=True, nullable=False)

    # --- Employee Info ---
    # nullable=False → this field is REQUIRED. SQLAlchemy will reject a row without it.
    employee_name  = Column(String, nullable=False)
    employee_email = Column(String, nullable=False, index=True)
    # index on email → fast querying of "all tickets by this employee"


    # --- Ticket Content ---
    subject     = Column(String, nullable=False)
    description = Column(Text,   nullable=False)
    # Text vs String:
    #   String → short values, stored efficiently, max ~255 chars by convention
    #   Text   → long values, no practical length limit — right for descriptions

    # --- Status ---
    # default="Open" → if you don't supply a status, SQLAlchemy sets it to "Open"
    # Valid values enforced at the API layer (Pydantic), not the DB layer
    # Values: "Open" | "In Progress" | "Closed"
    status = Column(String, nullable=False, default="Open")

    # --- Priority ---
    # Four levels: Low → Medium → High → Critical
    # Critical is for things like payment failures or outages
    # that need immediate attention before anything else.
    priority = Column(String, nullable=False, default="Medium")

    # --- Assignment ---
    # nullable=True (default) → tickets can exist unassigned
    # Just a plain text field for now (agent name or email)
    assigned_to = Column(String, nullable=True)

    # --- Timestamps ---
    # default=utcnow → SQLAlchemy calls this function when a row is first created
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)
    # onupdate=utcnow → SQLAlchemy calls this automatically on every UPDATE
    updated_at = Column(DateTime(timezone=True), default=utcnow, onupdate=utcnow, nullable=False)

    # --- Relationship ---
    # "notes" is a virtual attribute — not a real DB column.
    # SQLAlchemy uses it to let you do:  ticket.notes  → list of Note objects
    # cascade="all, delete-orphan" → if you delete a ticket, its notes are deleted too
    # back_populates="ticket" → the Note model has a matching .ticket attribute
    notes = relationship("Note", back_populates="ticket", cascade="all, delete-orphan")

    def __repr__(self):
        return f"<Ticket {self.ticket_id} | {self.status} | {self.priority}>"


# ---------------------------------------------------------------------------
# NOTES TABLE
# ---------------------------------------------------------------------------
class Note(Base):
    """
    Represents an internal note attached to a ticket.

    Notes are agent-only — internal observations, status updates,
    escalation reasons. They are NOT customer-facing replies.

    Relationships:
        - Many Notes → One Ticket  (many-to-one)
          Access via:  note.ticket  (returns the parent Ticket object)
    """

    __tablename__ = "notes"

    # --- Primary Key ---
    id = Column(Integer, primary_key=True, index=True)

    # --- Foreign Key ---
    # ForeignKey("tickets.ticket_id") → this column must match a value
    # that exists in tickets.ticket_id. The DB enforces this constraint.
    # If you try to create a note for a non-existent ticket, it will fail.
    ticket_id = Column(
        String,
        ForeignKey("tickets.ticket_id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    # ondelete="CASCADE" → if the parent ticket is deleted in the DB,
    # all its notes are automatically deleted too (DB-level safety net,
    # in addition to SQLAlchemy's cascade above)

    # --- Note Content ---
    note_text  = Column(Text,   nullable=False)
    created_by = Column(String, nullable=True)
    # nullable → notes can exist without a named author (e.g. system-generated notes)

    # --- Timestamp ---
    # Notes are immutable once written — no updated_at needed
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    # --- Relationship (reverse side) ---
    # back_populates="notes" → mirrors Ticket.notes relationship above
    ticket = relationship("Ticket", back_populates="notes")

    def __repr__(self):
        return f"<Note id={self.id} ticket={self.ticket_id} by={self.created_by}>"


# ---------------------------------------------------------------------------
# HARDWARE ASSETS TABLE
# ---------------------------------------------------------------------------
class HardwareAsset(Base):
    """
    Represents hardware assets such as laptops, desktops, and printers.
    """
    __tablename__ = "hardware_assets"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(String, unique=True, index=True, nullable=False)
    device_type = Column(String, nullable=False)  # "Laptop" | "Desktop" | "Printer"
    assigned_employee = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    def __repr__(self):
        return f"<HardwareAsset {self.asset_id} | {self.device_type} | {self.assigned_employee}>"


# ---------------------------------------------------------------------------
# EMPLOYEES TABLE
# ---------------------------------------------------------------------------
class Employee(Base):
    """
    Represents company employees and their assigned asset.
    """
    __tablename__ = "employees"

    id = Column(Integer, primary_key=True, index=True)
    employee_id = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    department = Column(String, nullable=False)
    assigned_asset = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    def __repr__(self):
        return f"<Employee {self.employee_id} | {self.name} | {self.department}>"


# ---------------------------------------------------------------------------
# NETWORK INFORMATION TABLE
# ---------------------------------------------------------------------------
class NetworkInfo(Base):
    """
    Represents network device information (IP address, MAC address, device name).
    """
    __tablename__ = "network_info"

    id = Column(Integer, primary_key=True, index=True)
    net_id = Column(String, unique=True, index=True, nullable=False)
    device_name = Column(String, nullable=False)
    ip_address = Column(String, nullable=False)
    mac_address = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), default=utcnow, nullable=False)

    def __repr__(self):
        return f"<NetworkInfo {self.net_id} | {self.device_name} | {self.ip_address}>"

