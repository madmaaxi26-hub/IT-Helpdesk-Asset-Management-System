
"""
schemas.py — Pydantic models for request validation and response shaping
"""

from pydantic import BaseModel, EmailStr, field_validator
from typing import Optional
from datetime import datetime


# ---------------------------------------------------------------------------
# NOTE SCHEMAS
# ---------------------------------------------------------------------------

class NoteCreate(BaseModel):
    note_text: str
    created_by: Optional[str] = None

    @field_validator("note_text")
    @classmethod
    def note_text_not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("note_text cannot be empty")
        return v.strip()


class NoteOut(BaseModel):
    id: int
    ticket_id: str
    note_text: str
    created_by: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# TICKET SCHEMAS
# ---------------------------------------------------------------------------

class TicketCreate(BaseModel):
    employee_name: str
    employee_email: EmailStr
    subject: str
    description: str
    priority: Optional[str] = "Medium"
    assigned_to: Optional[str] = None

    @field_validator("employee_name", "subject", "description")
    @classmethod
    def must_not_be_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("This field cannot be empty")
        return v.strip()

    @field_validator("priority")
    @classmethod
    def priority_must_be_valid(cls, v: str) -> str:
        allowed = {"Low", "Medium", "High", "Critical"}
        if v not in allowed:
            raise ValueError(
                f"priority must be one of: {', '.join(sorted(allowed))}"
            )
        return v

    @field_validator("employee_email")
    @classmethod
    def email_must_be_valid(cls, v: EmailStr) -> EmailStr:
        return v.lower()


class TicketUpdate(BaseModel):
    status: Optional[str] = None
    priority: Optional[str] = None
    assigned_to: Optional[str] = None

    @field_validator("status")
    @classmethod
    def status_must_be_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"Open", "In Progress", "Closed"}
        if v not in allowed:
            raise ValueError(
                f"status must be one of: {', '.join(sorted(allowed))}"
            )
        return v

    @field_validator("priority")
    @classmethod
    def priority_must_be_valid(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        allowed = {"Low", "Medium", "High", "Critical"}
        if v not in allowed:
            raise ValueError(
                f"priority must be one of: {', '.join(sorted(allowed))}"
            )
        return v


class TicketSummary(BaseModel):
    ticket_id: str
    employee_name: str
    employee_email: str
    subject: str
    status: str
    priority: str
    assigned_to: Optional[str]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class TicketDetail(BaseModel):
    ticket_id: str
    employee_name: str
    employee_email: str
    subject: str
    description: str
    status: str
    priority: str
    assigned_to: Optional[str]
    created_at: datetime
    updated_at: datetime
    notes: list[NoteOut] = []

    model_config = {"from_attributes": True}


class TicketCreatedResponse(BaseModel):
    ticket_id: str
    created_at: datetime

    model_config = {"from_attributes": True}


class UpdateResponse(BaseModel):
    success: bool
    updated_at: datetime


# ---------------------------------------------------------------------------
# HARDWARE ASSET SCHEMAS
# ---------------------------------------------------------------------------

class HardwareAssetCreate(BaseModel):
    device_type: str
    assigned_employee: Optional[str] = None

    @field_validator("device_type")
    @classmethod
    def validate_device_type(cls, v: str) -> str:
        v_clean = v.strip().title()
        allowed = {"Laptop", "Desktop", "Printer"}

        if v_clean not in allowed:
            raise ValueError(
                "device_type must be Laptop, Desktop, or Printer"
            )

        return v_clean


class HardwareAssetUpdate(BaseModel):
    device_type: Optional[str] = None
    assigned_employee: Optional[str] = None

    @field_validator("device_type")
    @classmethod
    def validate_device_type(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v

        v_clean = v.strip().title()
        allowed = {"Laptop", "Desktop", "Printer"}

        if v_clean not in allowed:
            raise ValueError(
                "device_type must be Laptop, Desktop, or Printer"
            )

        return v_clean

    @field_validator("assigned_employee")
    @classmethod
    def clean_employee_name(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        return v.strip() or None


class HardwareAssetOut(BaseModel):
    id: int
    asset_id: str
    device_type: str
    assigned_employee: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# EMPLOYEE SCHEMAS
# ---------------------------------------------------------------------------

class EmployeeCreate(BaseModel):
    name: str
    department: str
    assigned_asset: Optional[str] = None

    @field_validator("name", "department")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class EmployeeUpdate(BaseModel):
    name: Optional[str] = None
    department: Optional[str] = None
    assigned_asset: Optional[str] = None

    @field_validator("name", "department")
    @classmethod
    def not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        if not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()

    @field_validator("assigned_asset")
    @classmethod
    def clean_assigned_asset(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        return v.strip() or None


class EmployeeOut(BaseModel):
    id: int
    employee_id: str
    name: str
    department: str
    assigned_asset: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


# ---------------------------------------------------------------------------
# NETWORK INFO SCHEMAS
# ---------------------------------------------------------------------------

class NetworkInfoCreate(BaseModel):
    device_name: str
    ip_address: str
    mac_address: str

    @field_validator("device_name", "ip_address", "mac_address")
    @classmethod
    def not_empty(cls, v: str) -> str:
        if not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class NetworkInfoUpdate(BaseModel):
    device_name: Optional[str] = None
    ip_address: Optional[str] = None
    mac_address: Optional[str] = None

    @field_validator("device_name", "ip_address", "mac_address")
    @classmethod
    def not_empty(cls, v: Optional[str]) -> Optional[str]:
        if v is None:
            return v
        if not v.strip():
            raise ValueError("Field cannot be empty")
        return v.strip()


class NetworkInfoOut(BaseModel):
    id: int
    net_id: str
    device_name: str
    ip_address: str
    mac_address: str
    created_at: datetime

    model_config = {"from_attributes": True}
