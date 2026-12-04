# IT Helpdesk & Asset Management System

A full-stack internal IT support ticket and IT asset management system built with FastAPI, React, and SQLite. IT Executives can manage internal employee IT tickets, track company hardware assets (laptops, desktops, printers), manage employee department records, and maintain network IP/MAC address information.

---

## Core Modules

### 1. 🎫 Module 1 — Employee IT Helpdesk
- Create, track, filter, and resolve internal employee IT tickets
- 4 Priority levels: `Low`, `Medium`, `High`, `Critical`
- 3 Status levels: `Open`, `In Progress`, `Closed`
- Assign IT Executives to tickets
- Add internal resolution notes (visible to IT support team)
- Live stats snapshot & search by employee name, email, or subject

### 2. 🖥️ Module 2 — Hardware Assets
- Track company hardware: `Laptop 💻`, `Desktop 🖥️`, `Printer 🖨️`
- Unique auto-generated Asset ID (`AST-001`, `AST-002`, etc.)
- Assigned employee tracking
- Real-time search & device type summary metrics

### 3. 👨💼 Module 3 — Employees Directory
- Employee ID management (`EMP-001`, `EMP-002`, etc.)
- Employee Name & Department (`Engineering`, `IT Support`, `Finance`, `Human Resources`, `Sales`, `Marketing`, `Operations`)
- Assigned hardware asset tracking
- Real-time search & department metrics

### 4. 🌐 Module 4 — Network Information
- Network device record management (`NET-001`, `NET-002`, etc.)
- Device Name / Hostname (e.g., `DESKTOP-FIN-01`, `PRINTER-HR-01`)
- IP Address mapping (e.g., `192.168.1.105`)
- Physical MAC Address mapping (e.g., `00:1B:44:11:3A:B7`)
- Subnet status and search functionality

---

## Tech Stack

| Layer | Technology |
|---|---|
| **Backend** | Python, FastAPI, SQLAlchemy ORM |
| **Database** | SQLite (local dev database, production compatible with PostgreSQL) |
| **Frontend** | React, Vite, Tailwind CSS |
| **API Format** | REST API with Pydantic schema validation |

---

## Project Structure

```
support_system/
│
├── backend/                        # FastAPI backend
│   ├── app/
│   │   ├── __init__.py             # Makes app a Python package
│   │   ├── main.py                 # App entry point & router registration
│   │   ├── database.py             # DB engine, session factory, Base class
│   │   ├── models.py               # SQLAlchemy models (Tickets, Notes, Assets, Employees, NetworkInfo)
│   │   ├── schemas.py              # Pydantic schemas for request/response validation
│   │   ├── tickets.py              # Helpdesk ticket API route handlers
│   │   └── assets.py               # Hardware, Employee & Network API route handlers
│   ├── init_db.py                  # Creates tables & seeds sample data for all 4 modules
│   └── requirements.txt            # Python dependencies
│
└── frontend/                       # React frontend
    ├── src/
    │   ├── App.jsx                 # Root component with page routing
    │   ├── main.jsx                # React entry point
    │   ├── index.css               # Global styles & Tailwind directives
    │   ├── api.js                  # Centralized API client
    │   ├── utils.js                # Helpers, priority/status configs, formatting
    │   ├── components/
    │   │   ├── Sidebar.jsx         # Left navigation menu for all 4 modules
    │   │   ├── TicketCard.jsx      # Ticket card component
    │   │   └── StatsBar.jsx        # Helpdesk summary stats
    │   └── pages/
    │       ├── TicketList.jsx      # Helpdesk ticket list view
    │       ├── NewTicket.jsx       # Create ticket form
    │       ├── TicketDetail.jsx    # Ticket detail & internal notes view
    │       ├── HardwareAssets.jsx  # Module 2: Hardware Assets management
    │       ├── Employees.jsx       # Module 3: Employees directory
    │       └── NetworkInfo.jsx     # Module 4: Network Information mapping
    ├── tailwind.config.js          # Tailwind styling configuration
    ├── vite.config.js              # Vite bundler config
    └── package.json                # Node dependencies
```

---

## API Endpoints Summary

### Helpdesk API
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/tickets` | Create an employee IT ticket |
| `GET` | `/api/tickets` | List tickets with status/priority filtering and search |
| `GET` | `/api/tickets/{ticket_id}` | Get ticket details and internal resolution notes |
| `PATCH` | `/api/tickets/{ticket_id}` | Update status, priority, or assigned IT executive |
| `POST` | `/api/tickets/{ticket_id}/notes` | Add an internal IT support note |
| `DELETE` | `/api/tickets/{ticket_id}` | Delete a ticket and its notes |

### Hardware Assets API
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/hardware-assets` | List hardware assets with optional search |
| `POST` | `/api/hardware-assets` | Add a hardware asset (Laptop/Desktop/Printer) |
| `DELETE` | `/api/hardware-assets/{asset_id}` | Delete a hardware asset |

### Employees API
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/employees` | List employees with optional search |
| `POST` | `/api/employees` | Add an employee profile |
| `DELETE` | `/api/employees/{employee_id}` | Delete an employee profile |

### Network Info API
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/network-info` | List network devices with optional search |
| `POST` | `/api/network-info` | Add network device info (IP & MAC mapping) |
| `DELETE` | `/api/network-info/{net_id}` | Delete a network device record |

---

## Database Schemas

```
tickets
├── id               INTEGER  Primary key
├── ticket_id        TEXT     Unique human-readable ID (e.g. TKT-001)
├── employee_name    TEXT     Employee / Requester name
├── employee_email   TEXT     Employee / Requester email
├── subject          TEXT     Issue subject
├── description      TEXT     Detailed problem description
├── status           TEXT     Open / In Progress / Closed
├── priority         TEXT     Low / Medium / High / Critical
├── assigned_to      TEXT     Assigned IT Executive
├── created_at       DATETIME Auto-set on creation
└── updated_at       DATETIME Auto-updated on changes

notes
├── id               INTEGER  Primary key
├── ticket_id        TEXT     FK → tickets.ticket_id
├── note_text        TEXT     Resolution note content
├── created_by       TEXT     IT Executive name or email
└── created_at       DATETIME Timestamp

hardware_assets
├── id               INTEGER  Primary key
├── asset_id        TEXT     Unique Asset ID (e.g. AST-001)
├── device_type      TEXT     Laptop / Desktop / Printer
├── assigned_employee TEXT    Assigned employee name
└── created_at       DATETIME Timestamp

employees
├── id               INTEGER  Primary key
├── employee_id      TEXT     Unique Employee ID (e.g. EMP-001)
├── name             TEXT     Employee Name
├── department       TEXT     Department name
├── assigned_asset   TEXT     Assigned Asset ID
└── created_at       DATETIME Timestamp

network_info
├── id               INTEGER  Primary key
├── net_id           TEXT     Unique Record ID (e.g. NET-001)
├── device_name      TEXT     Device Hostname / Name
├── ip_address       TEXT     IP Address (e.g. 192.168.1.105)
├── mac_address      TEXT     MAC Address (e.g. 00:1B:44:11:3A:B7)
└── created_at       DATETIME Timestamp
```

---

## How to Run Locally

### 1. Backend Setup
```bash
cd backend

# (Optional) Create virtual environment
python -m venv venv
# Windows: venv\Scripts\activate
# Mac/Linux: source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create tables & seed SQLite database with sample data
python init_db.py

# Start FastAPI server
python -m uvicorn app.main:app --reload --port 8000
```
- **Interactive API Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)

### 2. Frontend Setup
Open a second terminal window:
```bash
cd frontend

# Install Node dependencies
npm install

# Start Vite dev server
npm run dev
```
- **Web Application**: [http://localhost:5173](http://localhost:5173)
