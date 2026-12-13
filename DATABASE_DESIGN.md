# StudentDesk — MongoDB Database Design

StudentDesk uses **MongoDB** with Mongoose ODM across **6 structured collections**, designed for role-based access control, SLA monitoring, file attachments, threaded troubleshooting comments, and an immutable ticket activity timeline.

## Connecting Your MongoDB Cluster

1. In MongoDB Atlas (or a local `mongod` instance), create a database named `studentdesk`.
2. Set `MONGO_URI` in `backend/.env`:
   ```env
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/studentdesk?retryWrites=true&w=majority
   ```
3. Start the backend (`npm run dev` or `npm start`) or run `npm run seed` inside `backend/` to automatically create indexes and seed initial categories, demo accounts, and Ticket `#HD1024`.

---

## Collections Overview

### 1. `users`
Stores students/employees (`user`), IT administrators (`admin`), and support specialists (`agent`).

| Field | Type | Constraints / Notes |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Required, 2–80 chars |
| `email` | String | Required, unique, lowercase, indexed |
| `passwordHash` | String | Bcrypt hash (`select: false`) |
| `role` | Enum | `'user' \| 'admin' \| 'agent'`, indexed |
| `studentId` | String | Optional student/employee ID |
| `department` | String | Academic or IT department |
| `specialization` | String | Agent role e.g. `Network Engineer`, `LMS & Portal Developer`, `IT Technician` |
| `phone` | String | Optional contact number |
| `isActive` | Boolean | Account active flag (Admin can deactivate) |
| `avatarColor` | String | UI badge color |
| `lastLoginAt` | Date | Last authentication timestamp |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

**Indexes:** `{ email: 1 }` (unique), `{ role: 1, isActive: 1 }`, text index on `{ name, email, specialization }`.

---

### 2. `categories`
Defines campus IT support domains, SLA targets, and recommended agent specialization.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `name` | String | Unique (`Network`, `College Email`, `Computer Labs`, `LMS`, `Student Portal`, `Printers & Equipment`) |
| `slug` | String | Unique URL-friendly slug |
| `description` | String | Scope of IT issues covered |
| `defaultPriority` | Enum | `'Low' \| 'Medium' \| 'High' \| 'Critical'` |
| `slaHours` | Number | Base SLA hours used to compute `tickets.dueAt` |
| `recommendedSpecialization` | String | Maps category to specialist role |
| `icon` | String | UI icon key |
| `isActive` | Boolean | Toggle category availability |

---

### 3. `tickets`
Core collection storing every reported campus issue, assignment state, SLA deadline, and attachments.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `ticketNumber` | String | Unique human-readable ID (e.g. `HD1024`, `HD1025`) |
| `title` | String | Issue headline (5–160 chars) |
| `description` | String | Detailed complaint description |
| `category` | String | Category name, indexed |
| `categoryId` | ObjectId | Ref `categories` |
| `priority` | Enum | `'Low' \| 'Medium' \| 'High' \| 'Critical'`, indexed |
| `status` | Enum | `'Open' \| 'Assigned' \| 'In Progress' \| 'Awaiting Info' \| 'Resolved' \| 'Closed' \| 'Reopened'`, indexed |
| `location` | String | Campus room / hostel / lab |
| `deviceInfo` | String | Device & OS/browser info |
| `reporter` | ObjectId | Ref `users` (Student/User), indexed |
| `assignedAgent` | ObjectId | Ref `users` (Support Agent), nullable, indexed |
| `assignedBy` | ObjectId | Ref `users` (Admin) |
| `assignedAt` | Date | Assignment timestamp |
| `attachments` | Array | `[{ filename, originalName, mimeType, size, url, uploadedBy, uploadedAt }]` |
| `dueAt` | Date | SLA target deadline (computed from category SLA × priority multiplier), indexed |
| `resolvedAt` | Date | Timestamp when marked `Resolved` |
| `closedAt` | Date | Timestamp when confirmed `Closed` |
| `reopenedCount` | Number | Count of ticket reopens |
| `resolutionSummary` | String | Final fix summary |

**Indexes:** `{ ticketNumber: 1 }` (unique), `{ status: 1, priority: 1, createdAt: -1 }`, `{ reporter: 1, createdAt: -1 }`, `{ assignedAgent: 1, status: 1 }`, `{ dueAt: 1, status: 1 }`, text index on `{ title, description, ticketNumber, category }`.

---

### 4. `comments`
Threaded communication between student reporters, admins, and support agents.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `ticketId` | ObjectId | Ref `tickets`, indexed |
| `author` | ObjectId | Ref `users` |
| `authorRole` | Enum | `'user' \| 'admin' \| 'agent'` |
| `message` | String | Comment body (max 3000 chars) |
| `commentType` | Enum | `'public' \| 'internal_note' \| 'info_request' \| 'resolution'` (`internal_note` is hidden from `user` role) |
| `attachments` | Array | Optional comment attachments |
| `createdAt`, `updatedAt` | Date | Automatic timestamps |

---

### 5. `ticket_activities`
Append-only chronological audit timeline recording every important lifecycle change.

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | ObjectId | Primary key |
| `ticketId` | ObjectId | Ref `tickets`, indexed |
| `actor` | ObjectId | Ref `users` |
| `actorName` | String | Snapshot of actor display name |
| `actorRole` | Enum | `'user' \| 'admin' \| 'agent'` |
| `actionType` | Enum | `CREATED`, `ASSIGNED`, `REASSIGNED`, `STATUS_CHANGED`, `PRIORITY_CHANGED`, `COMMENT_ADDED`, `INTERNAL_NOTE_ADDED`, `INFO_REQUESTED`, `RESOLVED`, `REOPENED`, `CLOSED`, `ATTACHMENT_ADDED` |
| `description` | String | Human-readable timeline message (e.g. `"Assigned to Rahul (Network Engineer) by Admin."`) |
| `metadata` | Mixed | Structured diff metadata (`fromStatus`, `toStatus`, `assignedToName`, etc.) |
| `createdAt` | Date | Immutable timestamp |

---

### 6. `counters`
Atomic sequence generator for collision-free `ticketNumber` values (`HD1025`, `HD1026`, ...).

| Field | Type | Notes |
| --- | --- | --- |
| `_id` | String | Sequence key (`"ticketNumber"`) |
| `seq` | Number | Current integer sequence (initialized at `1024`) |
