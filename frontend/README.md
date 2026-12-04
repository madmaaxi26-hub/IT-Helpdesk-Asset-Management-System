# IT Helpdesk & Asset Management System — Frontend

This is the React + Vite frontend application for the **Internal IT Helpdesk & Asset Management System**.

## Tech Stack
- **Framework**: React 19 + Vite
- **Styling**: Vanilla CSS & Tailwind CSS
- **API Client**: Centralized Fetch API client (`src/api.js`)

## Features & Pages
1. **🎫 Employee IT Helpdesk** (`src/pages/TicketList.jsx`, `src/pages/NewTicket.jsx`, `src/pages/TicketDetail.jsx`)
   - Create, list, search, and manage employee IT support tickets with internal resolution notes.
2. **🖥️ Hardware Assets** (`src/pages/HardwareAssets.jsx`)
   - Track company hardware (laptops, desktops, printers), Asset IDs, and assigned employees.
3. **👨💼 Employees Directory** (`src/pages/Employees.jsx`)
   - Manage employee profiles, departments, and assigned assets.
4. **🌐 Network Information** (`src/pages/NetworkInfo.jsx`)
   - Manage IP addresses, MAC addresses, and device hostnames.

## Project Running Commands

```bash
# Install dependencies
npm install

# Run local development server
npm run dev

# Build production distribution
npm run build
```

Development server will run at: [http://localhost:5173](http://localhost:5173)
