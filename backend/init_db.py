"""
init_db.py — Create tables and seed with sample data

Run this ONCE to set up your database:
    cd backend
    python init_db.py

What it does:
    1. Creates all tables defined in models.py (if they don't exist)
    2. Seeds a few sample tickets and notes so the app isn't empty on first load

Safe to re-run — it checks before inserting, so you won't get duplicates.
"""

import sys
import os

# Make sure Python can find the app package when running this script directly
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from app.database import engine, SessionLocal, Base
from app import models  # importing models registers them with Base


def create_tables():
    """
    Base.metadata.create_all() reads every class that inherits from Base
    (Ticket, Note) and issues CREATE TABLE IF NOT EXISTS for each one.
    It will never drop or alter an existing table — safe to call repeatedly.
    """
    print("Creating database tables...")
    Base.metadata.create_all(bind=engine)
    print("Tables created successfully.\n")


def seed_data():
    """
    Insert sample tickets and notes so the dashboard isn't empty.
    Skips seeding if tickets already exist.
    """
    db = SessionLocal()

    try:
        # Check if data already exists
        existing = db.query(models.Ticket).first()
        if existing:
            print("Database already has data — skipping seed.")
            return

        print("Seeding sample data...")

        # ------------------------------------------------------------------
        # Sample Tickets
        # ------------------------------------------------------------------
        tickets = [
            models.Ticket(
                ticket_id="TKT-001",
                employee_name="Priya Sharma",
                employee_email="priya.sharma@company.com",
                subject="Unable to login to domain VPN",
                description=(
                    "I have been trying to connect to the corporate VPN since this morning "
                    "but keep getting 'Authentication failed' error after password reset. "
                    "Need assistance to re-configure the client certificate."
                ),
                status="Open",
                priority="High",
                assigned_to="agent.rahul@support.com",
            ),
            models.Ticket(
                ticket_id="TKT-002",
                employee_name="Arjun Mehta",
                employee_email="arjun.mehta@company.com",
                subject="Dual monitor display not detecting secondary monitor",
                description=(
                    "My workstation desktop (AST-002) stopped detecting the second HDMI monitor "
                    "after yesterday's Windows system update. Driver rollback did not help."
                ),
                status="In Progress",
                priority="Medium",
                assigned_to="agent.sneha@support.com",
            ),
            models.Ticket(
                ticket_id="TKT-003",
                employee_name="Kavya Nair",
                employee_email="kavya.nair@company.com",
                subject="Requesting replacement laptop charger for AST-003",
                description=(
                    "The power adapter for my office laptop is overheating and failing to charge. "
                    "Requesting a replacement charger from IT inventory."
                ),
                status="Open",
                priority="Low",
                assigned_to=None,  # unassigned
            ),
            models.Ticket(
                ticket_id="TKT-004",
                employee_name="Rohan Desai",
                employee_email="rohan.desai@company.com",
                subject="HR Printer offline on 3rd floor subnet",
                description=(
                    "The network printer (NET-003 / 192.168.1.200) on 3rd floor is showing offline "
                    "for all HR department laptops. Need network port check."
                ),
                status="In Progress",
                priority="Critical",
                assigned_to="agent.rahul@support.com",
            ),
            models.Ticket(
                ticket_id="TKT-005",
                employee_name="Meera Iyer",
                employee_email="meera.iyer@company.com",
                subject="Software installation request — VS Code & Git",
                description=(
                    "Requesting admin permission to install VS Code and Git client on "
                    "new employee workstation."
                ),
                status="Closed",
                priority="Low",
                assigned_to="agent.sneha@support.com",
            ),
        ]


        # Add all tickets in one batch — more efficient than adding one by one
        db.add_all(tickets)
        db.flush()  # flush sends INSERT to DB but doesn't commit yet
        # flush is needed here so ticket_id values are available for notes below

        # ------------------------------------------------------------------
        # Sample Notes
        # ------------------------------------------------------------------
        notes = [
            models.Note(
                ticket_id="TKT-001",
                note_text=(
                    "Checked the auth logs — customer account shows 7 failed attempts "
                    "and was auto-locked. Sent unlock email. Waiting for confirmation."
                ),
                created_by="agent.rahul@support.com",
            ),
            models.Note(
                ticket_id="TKT-002",
                note_text=(
                    "Payment confirmed on our end (txn ID: PAY-339921). "
                    "Order creation failed due to inventory sync error. "
                    "Escalated to engineering team. Customer informed of 24hr resolution."
                ),
                created_by="agent.sneha@support.com",
            ),
            models.Note(
                ticket_id="TKT-002",
                note_text=(
                    "Engineering confirmed bug in inventory service — fix deployed. "
                    "Order manually created and confirmation sent to customer."
                ),
                created_by="agent.sneha@support.com",
            ),
            models.Note(
                ticket_id="TKT-004",
                note_text=(
                    "Reproduced on our test device. Photo upload service times out "
                    "on files above 4MB. Logged as bug #BUG-441 in tracker."
                ),
                created_by="agent.rahul@support.com",
            ),
            models.Note(
                ticket_id="TKT-005",
                note_text=(
                    "Return pickup scheduled for tomorrow 10AM-1PM. "
                    "Correct item dispatched via express — tracking ID: XPR-7821."
                ),
                created_by="agent.sneha@support.com",
            ),
        ]

        db.add_all(notes)

        # ------------------------------------------------------------------
        # Sample Hardware Assets
        # ------------------------------------------------------------------
        if not db.query(models.HardwareAsset).first():
            assets = [
                models.HardwareAsset(asset_id="AST-001", device_type="Laptop", assigned_employee="Priya Sharma"),
                models.HardwareAsset(asset_id="AST-002", device_type="Desktop", assigned_employee="Arjun Mehta"),
                models.HardwareAsset(asset_id="AST-003", device_type="Printer", assigned_employee="Kavya Nair"),
                models.HardwareAsset(asset_id="AST-004", device_type="Laptop", assigned_employee="Rohan Desai"),
            ]
            db.add_all(assets)

        # ------------------------------------------------------------------
        # Sample Employees
        # ------------------------------------------------------------------
        if not db.query(models.Employee).first():
            employees = [
                models.Employee(employee_id="EMP-001", name="Priya Sharma", department="Finance", assigned_asset="AST-001"),
                models.Employee(employee_id="EMP-002", name="Arjun Mehta", department="Engineering", assigned_asset="AST-002"),
                models.Employee(employee_id="EMP-003", name="Kavya Nair", department="Human Resources", assigned_asset="AST-003"),
                models.Employee(employee_id="EMP-004", name="Rohan Desai", department="IT Support", assigned_asset="AST-004"),
            ]
            db.add_all(employees)

        # ------------------------------------------------------------------
        # Sample Network Info
        # ------------------------------------------------------------------
        if not db.query(models.NetworkInfo).first():
            net_records = [
                models.NetworkInfo(net_id="NET-001", device_name="DESKTOP-FIN-01", ip_address="192.168.1.105", mac_address="00:1B:44:11:3A:B7"),
                models.NetworkInfo(net_id="NET-002", device_name="LAPTOP-ENG-02", ip_address="192.168.1.112", mac_address="A4:C3:F0:88:12:DE"),
                models.NetworkInfo(net_id="NET-003", device_name="PRINTER-HR-01", ip_address="192.168.1.200", mac_address="3C:D9:2B:44:55:FF"),
                models.NetworkInfo(net_id="NET-004", device_name="GATEWAY-ROUTER", ip_address="192.168.1.1", mac_address="00:0F:66:99:A1:00"),
            ]
            db.add_all(net_records)

        db.commit()  # commit saves everything permanently

        print(f"  [OK] Inserted {len(tickets)} tickets")
        print(f"  [OK] Inserted {len(notes)} notes")
        print("  [OK] Inserted sample Hardware Assets, Employees, and Network Info")
        print("\nDatabase ready!")



    except Exception as e:
        db.rollback()  # undo everything if anything failed
        print(f"Error seeding data: {e}")
        raise
    finally:
        db.close()


if __name__ == "__main__":
    create_tables()
    seed_data()
