# StudentDesk — Campus IT Issue & Complaint Management System (MERN)

**StudentDesk** is a full-stack MERN (MongoDB, Express, React + Vite, Node.js) helpdesk platform built for universities, colleges, and schools to centralize campus IT complaints across Student Wi-Fi, College Email, Computer Labs, LMS, Student Portals, and Printers.

## Features by User Role

- **User (Student / Reporter)**
  - Register & log in
  - Submit new tickets with category, urgency, campus location, device info, and file attachments
  - Track ticket status and assigned support specialist
  - Reply in ticket comments and upload additional diagnostics
  - Confirm fix to close a resolved ticket, or reopen it if the issue persists
- **Admin (IT Manager)**
  - View overall ticket metrics, unresolved queue, overdue SLA alerts, category breakdown, and agent workload
  - Filter & inspect all organization tickets
  - Assign & reassign tickets to Support Agents and adjust ticket priorities
  - Manage users and support agents (create accounts, activate/deactivate)
- **Support Agent (Network Engineer / IT Technician / Developer)**
  - View assigned active tickets and resolved history
  - Inspect full ticket descriptions, device context, and attachments
  - Update status (`In Progress`, `Awaiting Info`, `Resolved`)
  - Post public replies, info requests, resolution notes, and staff-only internal troubleshooting notes
- **Ticket Activity Timeline**
  - Every ticket maintains an immutable chronological audit trail (`CREATED`, `ASSIGNED`, `STATUS_CHANGED`, `COMMENT_ADDED`, `RESOLVED`, `REOPENED`, `CLOSED`, etc.).

## Quick Start

### 1. Configure MongoDB
Update `backend/.env` with your MongoDB Atlas cluster or local MongoDB URI:
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/studentdesk
JWT_SECRET=your_secure_jwt_secret
CLIENT_URL=http://localhost:5173
```
*(When the backend starts on an empty database, it automatically initializes the 6 collections, indexes, and sample seed data including Ticket `#HD1024`. You can also run `npm run seed` in `backend/` to reset and re-seed.)*

### 2. Run Backend
```bash
cd backend
npm install
npm run dev
```

### 3. Run Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Demo Accounts (Pre-Seeded)
| Role | Name | Email | Password |
| --- | --- | --- | --- |
| User (Student) | Student A | `student.a@university.edu` | `Student@123` |
| Admin | Admin | `admin@university.edu` | `Admin@123` |
| Support Agent | Rahul (Network Engineer) | `rahul.net@university.edu` | `Agent@123` |
| Support Agent | Priya Nair (LMS Developer) | `priya.lms@university.edu` | `Agent@123` |
| Support Agent | Vikram Patel (IT Technician) | `vikram.it@university.edu` | `Agent@123` |
