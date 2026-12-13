# StudentDesk

**Centralized Campus IT Issue & Complaint Management System (MERN Stack)**

StudentDesk is a full-stack helpdesk and complaint tracking platform built for universities, colleges, and schools. It replaces fragmented campus support channels—such as scattered emails, phone calls, and walk-in requests—with a unified ticketing workflow for **Student Wi-Fi**, **College Email**, **Computer Labs**, **Learning Management Systems (LMS)**, **Student Portals**, and **Campus Printers & Equipment**.

Students can submit categorized issues and track live progress; IT Administrators can triage, prioritize, monitor SLA compliance, and route tickets; and Support Agents (Network Engineers, IT Technicians, and LMS/Portal Developers) can investigate, communicate, and resolve tickets with a complete chronological **Ticket Activity Timeline**.

---

## Table of Contents

1. [Features and Functionality](#features-and-functionality)
2. [Technologies Used](#technologies-used)
3. [Application Architecture](#application-architecture)
4. [Setup and Installation Instructions](#setup-and-installation-instructions)
5. [Instructions to Run the Application](#instructions-to-run-the-application)
6. [Deployment](#deployment)
7. [Screenshots / Demonstration](#screenshots--demonstration)
8. [AI Development Experience (Code0 VS Code Extension)](#ai-development-experience-code0-vs-code-extension)
9. [Current Limitations](#current-limitations)

---

## Features and Functionality

### 1. Public Landing & Authentication Portal

- **Campus IT Landing Page** with top navigation bar and smooth-scrolling sections: **Platform**, **Solutions**, **Customers**, **Resources**, and **Company**, plus a Header and Footer.
- **Interactive Ticket `#HD1024` Scenario Preview** demonstrating the 4-step campus Wi-Fi resolution lifecycle right on the home page.
- **Sign In / Register & Login Pages** with JWT authentication, student account registration, and one-click demo role login options.

### 2. Role-Based Capabilities

#### User (Student / Reporter)

- Register and log in securely with university credentials.
- Create new support tickets with IT category, urgency/priority, campus location, device/OS details, and up to 5 file attachments (screenshots, logs, PDFs).
- View submitted tickets, filter by status or search query, and track the assigned support specialist.
- Post replies and upload additional diagnostic files in the ticket conversation.
- Confirm resolution to **Close** a resolved ticket, or **Reopen** it if the issue persists.

#### Admin (IT Support Manager)

- View all tickets across the organization in one command center.
- Monitor key operational metrics: total tickets, unresolved queue, overdue SLA alerts, unassigned tickets, mean resolution time, resolution rate, category distribution, and agent workload.
- Assign tickets to Support Agents (`Network Engineer`, `LMS & Portal Developer`, `IT Technician`) and reassign tickets when needed.
- Adjust ticket priorities (`Low`, `Medium`, `High`, `Critical`), which dynamically recalculates SLA due timestamps.
- Manage users and support agents (create new agents/admins/users, activate or deactivate accounts).

#### Support Agent (Resolver)

- View tickets assigned specifically to them, separated across active work and resolved ticket history.
- Inspect complete descriptions, campus locations, device info, and uploaded attachments.
- Update ticket status (`In Progress`, `Awaiting Info`, `Resolved`) and attach a resolution summary.
- Communicate with reporters via public comments or formal `Request Additional Info` prompts (automatically transitioning the ticket to `Awaiting Info`).
- Record **Internal Troubleshooting Notes** visible only to IT staff (`admin` and `agent`).

### 3. Ticket Activity Timeline & SLA Engine

- Every ticket maintains an immutable audit trail (`ticket_activities` collection) recording key events such as:
  - `Ticket created by Student A.`
  - `Assigned to Rahul (Network Engineer) by Admin.`
  - `Status changed to In Progress.`
  - `Comment added by Rahul.`
  - `Status changed to Resolved.`
  - `Ticket reopened by Student A.` / `Ticket closed and confirmed resolved by Student A.`
- Dynamic SLA deadlines (`dueAt`) computed from category SLA hours and priority multipliers, surfacing overdue tickets automatically.

---

## Technologies Used

### Frontend

- **React 19** (`react`, `react-dom`)
- **Vite 6** (`vite`, `@vitejs/plugin-react`)
- **Tailwind CSS v4** (`tailwindcss`, `@tailwindcss/vite`)
- **React Router v7** (`react-router-dom`)
- **Lucide React** (`lucide-react`) for UI iconography

### Backend & Database

- **Node.js** & **Express 4** (`express`)
- **MongoDB** & **Mongoose 8** (`mongoose`)
- **Authentication & Security**: `jsonwebtoken` (JWT), `bcryptjs`, `helmet`, `cors`
- **File Uploads & Logging**: `multer` (disk storage under `backend/uploads/`), `morgan`, `dotenv`

---

## Application Architecture

StudentDesk follows a decoupled **Client–Server MERN architecture** with Vite proxying `/api` and `/uploads` requests to the Express backend during development.

```text
StudentDesk/
├── backend/
│   ├── src/
│   │   ├── config/db.js              # MongoDB connection, placeholder guard & dbName fallback
│   │   ├── controllers/              # Route handlers (auth, tickets, comments, admin, categories)
│   │   ├── middleware/               # JWT auth & RBAC (auth.js), Multer upload, error handler
│   │   ├── models/                   # 6 Mongoose schemas (User, Category, Ticket, Comment, TicketActivity, Counter)
│   │   ├── routes/                   # Express REST routers (/api/auth, /api/tickets, /api/admin, /api/categories)
│   │   ├── seed/seedData.js          # Idempotent initial seed data & Ticket #HD1024 scenario
│   │   ├── utils/                    # Atomic ticketNumber generator & activityLogger helper
│   │   └── server.js                 # Express app bootstrap & auto-seed on empty cluster
│   ├── uploads/                      # Uploaded ticket attachments
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.js             # Fetch wrapper with JWT header & FormData support
│   │   ├── components/               # Navbar, Footer, DashboardLayout, StatusBadge, NewTicketModal
│   │   ├── context/AuthContext.jsx   # Global auth state & session persistence
│   │   ├── pages/                    # LandingPage, LoginPage, RegisterPage, User/Admin/Agent Dashboards, TicketDetailPage
│   │   ├── utils/formatters.js       # Date, relative time, file size & SLA overdue helpers
│   │   ├── App.jsx                   # Role-aware protected routing
│   │   └── main.jsx
│   └── vite.config.js                # Vite + Tailwind v4 + /api proxy config
├── DATABASE_DESIGN.md                # Detailed MongoDB schema, fields, and index specification
├── .gitignore
└── package.json
```

### MongoDB Collections Summary

See [DATABASE_DESIGN.md](DATABASE_DESIGN.md) for the complete schema and index design:

1. **`users`** — Accounts, bcrypt hashes, roles (`user`, `admin`, `agent`), specializations, active flags.
2. **`categories`** — Campus IT categories (`Network`, `College Email`, `Computer Labs`, `LMS`, `Student Portal`, `Printers & Equipment`) and SLA defaults.
3. **`tickets`** — Ticket metadata, reporter/agent references, SLA `dueAt`, attachments, and resolution details.
4. **`comments`** — Public replies, info requests, resolution notes, and staff-only internal notes.
5. **`ticket_activities`** — Append-only chronological timeline events per ticket.
6. **`counters`** — Atomic sequence counter for unique human-readable ticket numbers (`HD1025`, `HD1026`, ...).

---

## Setup and Installation Instructions

### Prerequisites

- **Node.js** (v18+ recommended; tested on Node v25.8.1)
- **npm** (v9+ recommended)
- **MongoDB** (MongoDB Atlas cluster URI or local `mongod` instance)

### 1. Clone or Open the Repository

```bash
cd StudentDesk
```

### 2. Install Dependencies

Install packages for both the backend and frontend:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure Environment Variables

Create `backend/.env` from `backend/.env.example`:

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env` and set your MongoDB connection string and JWT secret:

```env
PORT=5001
MONGO_URI=mongodb+srv://<your_db_username>:<your_db_password>@<your_cluster>.mongodb.net/studentdesk?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Note:** Ensure your MongoDB Atlas **Database Access** credentials are valid and your IP address is allowed in **Network Access**. When the server starts against an empty `studentdesk` database, it automatically seeds the initial collections, demo accounts, and Ticket `#HD1024`.

---

## Instructions to Run the Application

### 1. Start the Backend Server

From the `backend/` directory (or using the root script `npm run dev:backend`):

```bash
cd backend
npm run dev
```

The API runs at `http://localhost:5001` (health check: `GET http://localhost:5001/api/health`).

_(Optional)_ To reset and re-seed the database manually at any time:

```bash
cd backend
npm run seed
```

### 2. Start the Frontend (React + Vite)

In a second terminal, from the `frontend/` directory (or using `npm run dev:frontend` at the root):

```bash
cd frontend
npm run dev
```

Open **`http://localhost:5173`** in your browser.

### 3. Production Frontend Build

To verify or generate the production bundle:

```bash
cd frontend
npm run build
```

### 4. Demo Accounts & Scenario Walkthrough (`#HD1024`)

You can log in manually or use the one-click **Role Demo Login** buttons on `/login`:

| Role           | Name                                  | Email                      | Password      |
| -------------- | ------------------------------------- | -------------------------- | ------------- |
| User (Student) | Student A                             | `student.a@university.edu` | `Student@123` |
| Admin          | Admin                                 | `admin@university.edu`     | `Admin@123`   |
| Support Agent  | Rahul (`Network Engineer`)            | `rahul.net@university.edu` | `Agent@123`   |
| Support Agent  | Priya Nair (`LMS & Portal Developer`) | `priya.lms@university.edu` | `Agent@123`   |
| Support Agent  | Vikram Patel (`IT Technician`)        | `vikram.it@university.edu` | `Agent@123`   |

---

## Deployment

StudentDesk is deployed using a split cloud architecture with **Vercel** for the React + Vite frontend, **Render** for the Express/Node.js backend API, and **MongoDB Atlas** for the managed database.

- **Live Frontend (Vercel):** [https://student-desk-one.vercel.app](https://student-desk-one.vercel.app)

### Frontend on Vercel (`frontend/`)
- Configured with **Root Directory** set to `frontend`, **Build Command** `npm run build`, and **Output Directory** `dist`.
- Connects to the Render backend via the `VITE_API_URL` environment variable (resolved in `frontend/src/api/client.js`).
- Includes `frontend/vercel.json` rewrite rules (`/(.*) -> /index.html`) to support client-side React Router routes (`/login`, `/register`, `/dashboard`, `/tickets/:id`) on direct page loads and refreshes.

### Backend on Render (`backend/`)
- Configured as a **Web Service** with **Root Directory** set to `backend`, **Build Command** `npm install`, and **Start Command** `npm start`.
- Connected to **MongoDB Atlas** via `MONGO_URI`, with `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` configured in Render's Environment variables so CORS allows requests from `https://student-desk-one.vercel.app`.

---

## Screenshots / Demonstration

- Home Page & Interactive Ticket #HD1024 Walkthrough

  <img width="1080" height="855" alt="download" src="https://github.com/user-attachments/assets/3689c42b-1bcc-4c27-b6cd-e983e6dd2a96" />

- Student Dashboard & Raise Ticket Modal

<img width="1278" height="711" alt="Screenshot 2026-12-13 at 8 52 37 PM" src="https://github.com/user-attachments/assets/ecda1ce8-73a6-4192-a9dc-a774b330e18a" />

- Admin Command Center (Analytics, SLA Overdue Alerts & Assignment)

<img width="1268" height="683" alt="Screenshot 2026-12-13 at 8 50 06 PM" src="https://github.com/user-attachments/assets/12bbc648-1ca9-487c-9f1b-f5a52141dc07" />

- Support Agent Workbench & Ticket Activity Timeline

<img width="1275" height="712" alt="Screenshot 2026-12-13 at 9 01 49 PM" src="https://github.com/user-attachments/assets/50e4af7b-52c9-44f9-9db5-cc8f972ec270" />

---

## AI Development Experience (Code0 VS Code Extension)

Throughout building **StudentDesk**, the **Code0 VS Code Extension** served as an interactive engineering assistant inside the IDE—helping design the document data model, scaffold role-isolated REST endpoints and React components, diagnose runtime bugs, and validate end-to-end ticket workflows. Working with Code0 accelerated boilerplate setup while keeping full control over role permissions, database indexing, and UI polish.

### Specific Tasks Completed with Code0

1. **MongoDB 6-Collection Schema & SLA/Counter Design**
   - Used Code0 to design the normalized Mongoose models (`User`, `Category`, `Ticket`, `Comment`, `TicketActivity`, and `Counter`), add compound indexes for SLA overdue queries and role-filtered dashboards, and create `DATABASE_DESIGN.md` plus an idempotent seed script featuring the `#HD1024` Wi-Fi scenario.
2. **Role-Based REST API & Ticket Activity Timeline Implementation**
   - Collaborated with Code0 to build the Express controllers (`ticketController.js`, `commentController.js`, `adminController.js`) with strict role-based status transition rules, staff-only `internal_note` filtering, Multer attachment handling, and an `activityLogger` utility that automatically records every lifecycle change.
3. **React + Vite Landing Page & Role-Specific Dashboards**
   - Used Code0 to scaffold the Tailwind CSS v4 frontend—including the multi-section landing page (`Platform`, `Solutions`, `Customers`, `Resources`, `Company`), JWT `AuthContext`, and tailored workspaces for Students (`UserDashboard`), IT Admins (`AdminDashboard`), Support Agents (`AgentDashboard`), and the shared `TicketDetailPage`.
4. **Debugging Authorization & MongoDB Atlas Connection Issues**
   - Used Code0 to diagnose and fix an authorization bug in `canAccessTicket` inside `backend/src/controllers/ticketController.js`, where populated `reporter` and `assignedAgent` Mongoose subdocuments broke `.toString()` ID comparisons when viewing ticket details (`GET /api/tickets/:id`).
   - Also used Code0 to troubleshoot a MongoDB Atlas `bad auth : Authentication failed` startup error, adding placeholder credential detection and automatic `studentdesk` `dbName` fallback logic in `backend/src/config/db.js`.
5. **End-to-End API Workflow Verification & Production Build Checks**
   - Used Code0 to write and run an automated verification script against an isolated MongoDB instance covering registration, role logins, ticket creation (`#HD1025`), forbidden student assignment checks (`403`), admin assignment, internal notes vs. student visibility, info requests, resolution, reopening, closing, and full `TicketActivity` timeline assertions, alongside verifying the Vite production build (`npm run build`).

---

## Current Limitations

- **Single-Organization (Single-Campus) Architecture:** Right now, StudentDesk is built as a single-organization (single-campus) application. All `admin` users share visibility across all tickets, users, and statistics in the same database rather than being isolated by organization/tenant. Supporting multiple independent colleges on one shared deployment would require adding an `organizations` collection, indexing `organizationId` across `users`, `tickets`, `categories`, `comments`, `ticket_activities`, and `counters`, and scoping all API queries by `req.user.organizationId`.
- **Ephemeral Attachment Storage on Free Hosting:** Ticket attachments are stored on local disk via `multer` under `backend/uploads/`. On ephemeral cloud containers such as Render's free tier, uploaded files are reset whenever the service restarts or redeploys; persistent cloud object storage (e.g., AWS S3 or Cloudinary) would be needed for long-term attachment retention.
- **Render Free-Tier Cold Starts:** When hosted on Render's free plan, the backend service spins down after 15 minutes of inactivity, causing the first API request after idle periods to take ~30–50 seconds while the instance wakes up.
- **No Real-Time Push or Email Notifications:** Ticket status updates, assignments, and comments rely on refreshing or navigating views rather than live WebSocket/SSE push updates or outbound email/SMS alerts.
- **Admin-Only Provisioning for Staff Accounts:** Public self-registration (`/register`) only creates `user` (Student) accounts for security; creating additional `admin` or `agent` accounts requires logging in as an existing Admin or seeding the database.
