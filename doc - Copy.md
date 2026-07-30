# CRM Pro — Full Project Documentation

> **Stack:** Spring Boot 3.3 (Java 17) + React 19 + Vite + TypeScript + Tailwind CSS + MySQL  
> **Server:** Backend on `http://localhost:8080` | Frontend on `http://localhost:5173`

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack & Architecture](#2-tech-stack--architecture)
3. [User Roles & Permissions](#3-user-roles--permissions)
4. [Modules & Features](#4-modules--features)
5. [Role-by-Role Capability Matrix](#5-role-by-role-capability-matrix)
6. [Backend API Reference](#6-backend-api-reference)
7. [Frontend Route Map](#7-frontend-route-map)
8. [Database Schema Overview](#8-database-schema-overview)
9. [Security & Authentication Flow](#9-security--authentication-flow)
10. [Running the Project](#10-running-the-project)

---

## 1. Project Overview

**CRM Pro** is a full-stack, enterprise-grade Customer Relationship Management system. It enables sales teams, managers, and support staff to manage the complete customer lifecycle — from lead capture and qualification, through deal negotiation, to customer management and post-sale support.

### Key Capabilities
- Role-based access control (ADMIN, MANAGER, SALES, SUPPORT)
- Visual Kanban board for deal pipeline management with drag-and-drop
- Real-time work queue showing prioritized tasks and leads
- Activity timeline auditing every record change
- Live analytics and reports dashboards with date-range filtering
- Lead-to-Customer conversion workflow
- Full CRUD for Leads, Contacts, Deals, Tasks, Customers, and Users

---

## 2. Tech Stack & Architecture

### Backend
| Layer | Technology |
|---|---|
| Framework | Spring Boot 3.3.0 |
| Language | Java 17 |
| Security | Spring Security + JWT (stateless) |
| ORM | Spring Data JPA + Hibernate |
| Database | MySQL 8 |
| Migrations | Flyway |
| Validation | Jakarta Bean Validation |
| Docs | SpringDoc OpenAPI (Swagger UI at `/swagger-ui/index.html`) |
| Dev Tools | Spring Boot DevTools (hot reload) |

### Frontend
| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 5 |
| Language | TypeScript |
| Styling | Tailwind CSS + Custom CSS design system |
| State | React Context API |
| Routing | React Router v6 |
| HTTP Client | Axios |
| Charts | Recharts |
| Animations | Framer Motion |
| Drag & Drop | @hello-pangea/dnd |
| Notifications | react-hot-toast |

### Architecture Pattern
```
Browser (React SPA)
    │
    ▼
React Router (Public / Protected Routes)
    │
    ▼
AuthContext (JWT stored in localStorage)
    │
    ▼
Axios API Service  ──►  Spring Boot REST API
                            │
                      Spring Security (JWT Filter)
                            │
                      Service Layer (Business Logic)
                            │
                      Repository Layer (JPA)
                            │
                         MySQL DB
```

---

## 3. User Roles & Permissions

There are **4 roles** in the system. Each role has a different scope of access.

### Role Hierarchy

```
ADMIN
  └─► Full access to everything, including user management
MANAGER
  └─► Access to team data, can assign and manage
SALES
  └─► Access to their own leads, deals, and tasks
SUPPORT
  └─► Read-only access to tasks and customers; cannot modify sales data
```

---

### ADMIN
The most powerful role. Manages the entire system.

**Can do:**
- Create, edit, delete, activate, and deactivate **any user**
- View all users and filter by role
- Create, edit, delete **any customer**
- Create, edit, delete **any lead** and assign to any user
- Create, edit, delete **any contact**
- Create, edit, delete **any deal**
- Move deals between all pipeline stages (including Closed Won/Lost)
- Create, edit, assign, and delete **any task**
- View **all activity logs** (full timeline on Dashboard)
- View **full Reports & Analytics** dashboard
- Export reports
- Convert leads to customers
- View and interact with the full Work Queue

---

### MANAGER
Team-level access. Can manage their team's data but cannot manage system users.

**Can do:**
- View all users (read-only list)
- Create and edit customers
- Create, edit, assign, and delete leads
- Create, edit, and delete contacts
- Create, edit, assign, and delete deals
- Move deals between pipeline stages (including Closed Won/Lost)
- Create, edit, assign, and delete tasks
- Convert leads to customers
- View Reports & Analytics (scoped to all data)
- View Work Queue (team scope)

**Cannot do:**
- Create, edit, delete, activate/deactivate users

---

### SALES
Individual contributor. Manages their own pipeline.

**Can do:**
- Create leads (assigned to self by default)
- Edit leads (own + assigned)
- View all leads (read access)
- Update lead status
- Create and edit contacts
- Create and edit deals (own)
- Move deals between pipeline stages (own deals)
- View all customers
- Create and update task status
- View Work Queue (own tasks and leads)
- View Reports (scoped to their own data)

**Cannot do:**
- Delete leads or deals
- Assign leads/tasks to others
- Convert leads to customers
- Manage users or customers (create/delete)
- Access Activity Timeline (Dashboard widget hidden)

---

### SUPPORT
Read-only role focused on customer service.

**Can do:**
- View all leads (read-only)
- View all contacts (read-only)
- View all customers (read-only)
- View and update **status** of tasks assigned to them
- View their own Work Queue items
- View deal pipeline (read-only, drag-and-drop disabled)

**Cannot do:**
- Create or modify leads, contacts, or deals
- Create tasks
- Assign work to others
- Access Reports & Analytics
- See Activity Timeline

---

## 4. Modules & Features

### 4.1 Authentication

**Routes:** `/login`, `/register`
**Backend:** `POST /api/auth/login`, `POST /api/auth/register`

- JWT-based authentication (stateless, no sessions)
- Token stored in `localStorage`
- Token automatically attached to every API request via Axios interceptor
- Expired/invalid tokens redirect to `/login`
- Public routes redirect authenticated users to `/dashboard`

---

### 4.2 Dashboard

**Route:** `/dashboard` | **Backend:** `GET /api/dashboard` | **Access:** All roles

The dashboard is role-aware — each role sees different stat cards.

| Widget | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| Total Customers stat | ✅ | ✅ | — | — |
| Total Users stat | ✅ | — | — | — |
| Revenue stat | ✅ | ✅ | — | — |
| Lead stats | ✅ | ✅ | ✅ | — |
| Deal stats | ✅ | ✅ | ✅ | — |
| My Tasks / Open Tasks | ✅ | ✅ | ✅ | ✅ |
| Work Queue panel | ✅ | ✅ | ✅ | ✅ |
| Activity Timeline | ✅ | — | — | — |
| Quick Action buttons | ✅ | ✅ | ✅ | — |

**Work Queue click navigation:**
- Task items → `/tasks`
- Lead items → `/leads/:id`
- Deal items → `/deals/:id`

---

### 4.3 Leads

**Routes:** `/leads`, `/leads/new`, `/leads/:id`, `/leads/:id/edit`
**Backend:** `GET|POST|PUT|DELETE /api/leads`

**Lead Statuses:** `NEW` → `CONTACTED` → `QUALIFIED` → `CONVERTED` | `LOST`

| Action | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| View list | ✅ | ✅ | ✅ | ✅ |
| View detail | ✅ | ✅ | ✅ | ✅ |
| Create new lead | ✅ | ✅ | ✅ | — |
| Edit lead | ✅ | ✅ | ✅ | — |
| Delete lead | ✅ | ✅ | — | — |
| Assign lead to user | ✅ | ✅ | — | — |
| Update status | ✅ | ✅ | ✅ | ✅ |
| Convert to customer | ✅ | ✅ | — | — |

**Convert Lead flow:**
1. ADMIN/MANAGER clicks **Convert Lead** on a lead
2. A dialog appears to confirm conversion details
3. A new Customer record is created in the database
4. Lead status changes to `CONVERTED`
5. Activity log entry is automatically created

---

### 4.4 Contacts

**Routes:** `/contacts`, `/contacts/create`, `/contacts/:id`, `/contacts/:id/edit`
**Backend:** `GET|POST|PUT|DELETE /api/contacts`

Contacts are people associated with a Customer account.

| Action | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| View list | ✅ | ✅ | ✅ | ✅ |
| Create contact | ✅ | ✅ | ✅ | — |
| Edit contact | ✅ | ✅ | ✅ | — |
| Delete contact | ✅ | ✅ | — | — |
| Set as primary contact | ✅ | ✅ | ✅ | — |

---

### 4.5 Deals (Kanban Pipeline)

**Routes:** `/deals`, `/deals/new`, `/deals/:id`, `/deals/:id/edit`
**Backend:** `GET|POST|PUT|PATCH|DELETE /api/deals`

**Pipeline Stages:**
1. `PROSPECTING`
2. `PROPOSAL`
3. `NEGOTIATION`
4. `CLOSED_WON` ✅
5. `CLOSED_LOST` ❌

| Action | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| View Kanban board | ✅ | ✅ | ✅ | ✅ (read) |
| Create deal | ✅ | ✅ | ✅ | — |
| Edit deal | ✅ | ✅ | ✅ | — |
| Delete deal | ✅ | ✅ | — | — |
| Drag & drop stage change | ✅ | ✅ | ✅ | — |
| Dropdown stage change | ✅ | ✅ | ✅ | — |

**Special behavior — CLOSED_LOST:**
Whether using drag-and-drop OR the dropdown selector, moving a deal to `CLOSED_LOST` triggers a **mandatory Loss Reason modal**. The user must enter a reason before the change is saved. Cancelling the modal resets the deal back to its previous stage.

---

### 4.6 Tasks

**Route:** `/tasks`
**Backend:** `GET|POST|PUT|PATCH|DELETE /api/tasks`

**Task Statuses:** `NEW` → `IN_PROGRESS` → `COMPLETED` | `OVERDUE`
**Priorities:** LOW, MEDIUM, HIGH, URGENT

| Action | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| View tasks | ✅ all | ✅ team | ✅ own | ✅ own |
| Create task | ✅ | ✅ | ✅ | — |
| Edit task | ✅ | ✅ | ✅ own | — |
| Delete task | ✅ | ✅ | — | — |
| Assign task | ✅ | ✅ | — | — |
| Update status | ✅ | ✅ | ✅ | ✅ own |
| View history | ✅ | ✅ | ✅ | ✅ |

---

### 4.7 Customers

**Route:** `/customers/:id`
**Backend:** `GET|POST|PUT|PATCH|DELETE /api/customers`

| Action | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| View detail | ✅ | ✅ | ✅ | ✅ |
| Create customer | ✅ | ✅ | — | — |
| Edit customer | ✅ | ✅ | ✅ | — |
| Delete customer | ✅ | — | — | — |
| Assign to user | ✅ | ✅ | — | — |
| Change status | ✅ | ✅ | — | — |

---

### 4.8 Users (Admin)

**Routes:** `/users`, `/users/create`, `/users/:id`, `/users/:id/edit`
**Backend:** `GET|POST|PUT|PATCH|DELETE /api/users`
**Access:** ADMIN full access | MANAGER read-only

| Action | ADMIN | MANAGER |
|---|:---:|:---:|
| View user list | ✅ | ✅ |
| Create user | ✅ | — |
| Edit user | ✅ | — |
| Delete user | ✅ | — |
| Activate / Deactivate | ✅ | — |

---

### 4.9 Activity Timeline

**Backend:** `GET /api/activities`
**Dashboard widget:** Visible to **ADMIN only**

Every significant action automatically creates an activity log:
- Lead created / status changed / assigned / converted
- Deal created / stage changed / closed
- Task created / assigned / status changed / completed
- Contact created / updated
- Customer created / status changed

Each entry contains: entity type+ID, activity type, description, user who performed it, timestamp, and severity level.

---

### 4.10 Work Queue

**Backend:** `GET /api/workqueue` | **Access:** All roles (scoped)

The Work Queue shows prioritized pending items that need immediate attention.

| Item Type | Navigates To |
|---|---|
| TASK | `/tasks` |
| LEAD | `/leads/:id` |
| DEAL | `/deals/:id` |

**Data scope:**
- ADMIN/MANAGER: All items across the system
- SALES/SUPPORT: Only their own assigned items

---

### 4.11 Reports & Analytics

**Route:** `/reports` | **Backend:** `GET /api/v1/reports/*`
**Access:** All roles (SALES/SUPPORT see only their own scoped data)

**Date Range Options:** Today | Yesterday | Last 7 Days | This Month | Last Month | This Year

**Sections:**
- **Sales Overview** — Revenue, Pipeline Value, Win Rate, Avg Deal Size
- **Lead Analytics** — Total/New/Qualified/Converted, Conversion Rate, Pie Chart
- **Customer Analytics** — Total, Active, Churn Rate
- **Task Analytics** — Total, Completed, Overdue, Completion Rate
- **Team Performance Leaderboard** *(ADMIN/MANAGER only)* — ranked by revenue
- **Activity Analytics** — Most active users, activity by day
- **Charts** — Revenue trend (area), Deals by stage (bar), Lead status (pie)

---

### 4.12 Settings

**Route:** `/settings` | **Access:** All authenticated users

Profile settings page for the logged-in user to view and update their own profile.

---

## 5. Role-by-Role Capability Matrix

| Feature | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| Login / Logout | ✅ | ✅ | ✅ | ✅ |
| Dashboard (full stats) | ✅ | ✅ | limited | limited |
| Work Queue | ✅ all | ✅ team | ✅ own | ✅ own |
| Activity Timeline widget | ✅ | ❌ | ❌ | ❌ |
| View Leads | ✅ | ✅ | ✅ | ✅ |
| Create Leads | ✅ | ✅ | ✅ | ❌ |
| Edit Leads | ✅ | ✅ | ✅ | ❌ |
| Delete Leads | ✅ | ✅ | ❌ | ❌ |
| Assign Leads | ✅ | ✅ | ❌ | ❌ |
| Convert Lead → Customer | ✅ | ✅ | ❌ | ❌ |
| View Contacts | ✅ | ✅ | ✅ | ✅ |
| Create / Edit Contacts | ✅ | ✅ | ✅ | ❌ |
| Delete Contacts | ✅ | ✅ | ❌ | ❌ |
| View Deals (Kanban) | ✅ | ✅ | ✅ | ✅ read |
| Create / Edit Deals | ✅ | ✅ | ✅ | ❌ |
| Move Deal Stage | ✅ | ✅ | ✅ | ❌ |
| Close Lost (with reason) | ✅ | ✅ | ✅ | ❌ |
| Delete Deals | ✅ | ✅ | ❌ | ❌ |
| View Tasks | ✅ all | ✅ team | ✅ own | ✅ own |
| Create Tasks | ✅ | ✅ | ✅ | ❌ |
| Assign Tasks | ✅ | ✅ | ❌ | ❌ |
| Update Task Status | ✅ | ✅ | ✅ | ✅ own |
| Delete Tasks | ✅ | ✅ | ❌ | ❌ |
| View Customers | ✅ | ✅ | ✅ | ✅ |
| Create Customers | ✅ | ✅ | ❌ | ❌ |
| Edit Customers | ✅ | ✅ | ✅ | ❌ |
| Delete Customers | ✅ | ❌ | ❌ | ❌ |
| User Management (CRUD) | ✅ | ❌ | ❌ | ❌ |
| View Users List | ✅ | ✅ | ❌ | ❌ |
| Reports & Analytics | ✅ full | ✅ full | ✅ scoped | ❌ |
| Settings (own profile) | ✅ | ✅ | ✅ | ✅ |

---

## 6. Backend API Reference

All authenticated endpoints require: `Authorization: Bearer <token>`

### Auth (Public)
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Login — returns JWT + user info |
| POST | `/api/auth/register` | Register a new account |

### Leads
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/leads` | All | Paginated lead list |
| POST | `/api/leads` | All | Create lead |
| GET | `/api/leads/{id}` | All | Lead detail |
| PUT | `/api/leads/{id}` | All | Update lead |
| DELETE | `/api/leads/{id}` | ADMIN, MANAGER | Delete lead |
| PATCH | `/api/leads/{id}/assign` | ADMIN, MANAGER | Assign to user |
| PATCH | `/api/leads/{id}/status` | All | Update status |
| POST | `/api/leads/{id}/convert` | ADMIN, MANAGER | Convert to customer |
| GET | `/api/leads/search` | All | Search leads |

### Contacts
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/contacts` | All | Get contacts |
| POST | `/api/contacts` | ADMIN, MANAGER, SALES | Create contact |
| GET | `/api/contacts/{id}` | All | Contact detail |
| PUT | `/api/contacts/{id}` | ADMIN, MANAGER, SALES | Update contact |
| DELETE | `/api/contacts/{id}` | ADMIN, MANAGER | Delete contact |
| PATCH | `/api/contacts/{id}/primary` | ADMIN, MANAGER, SALES | Set as primary |
| GET | `/api/contacts/customer/{id}` | All | Contacts by customer |
| GET | `/api/contacts/search` | All | Search |

### Deals
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/deals` | All | Paginated deal list |
| POST | `/api/deals` | ADMIN, MANAGER, SALES | Create deal |
| GET | `/api/deals/{id}` | All | Deal detail |
| PUT | `/api/deals/{id}` | ADMIN, MANAGER, SALES | Update deal |
| PATCH | `/api/deals/{id}/stage` | ADMIN, MANAGER, SALES | Change stage (CLOSED_LOST requires lossReason) |
| DELETE | `/api/deals/{id}` | ADMIN, MANAGER | Delete deal |

### Tasks
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/tasks` | All | All tasks (scoped) |
| POST | `/api/tasks` | ADMIN, MANAGER, SALES | Create task |
| GET | `/api/tasks/{id}` | All | Task detail |
| PUT | `/api/tasks/{id}` | ADMIN, MANAGER, SALES | Update task |
| DELETE | `/api/tasks/{id}` | ADMIN, MANAGER | Delete task |
| PATCH | `/api/tasks/{id}/assign` | ADMIN, MANAGER | Assign to user |
| PATCH | `/api/tasks/{id}/status` | All | Update status |
| GET | `/api/tasks/my` | All | My assigned tasks |
| GET | `/api/tasks/team` | ADMIN, MANAGER | Team tasks |
| GET | `/api/tasks/history/{id}` | All | Assignment history |
| GET | `/api/tasks/search` | All | Search tasks |

### Customers
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/customers` | All | Customer list |
| POST | `/api/customers` | ADMIN, MANAGER | Create customer |
| GET | `/api/customers/{id}` | All | Customer detail |
| PUT | `/api/customers/{id}` | ADMIN, MANAGER, SALES | Update customer |
| DELETE | `/api/customers/{id}` | ADMIN only | Delete customer |
| PATCH | `/api/customers/{id}/assign/{userId}` | ADMIN, MANAGER | Assign to user |
| PATCH | `/api/customers/{id}/status` | ADMIN, MANAGER | Update status |
| GET | `/api/customers/search` | All | Search |

### Users
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/users` | ADMIN, MANAGER | List users |
| POST | `/api/users` | ADMIN only | Create user |
| GET | `/api/users/{id}` | ADMIN, MANAGER | User detail |
| PUT | `/api/users/{id}` | ADMIN only | Update user |
| DELETE | `/api/users/{id}` | ADMIN only | Delete user |
| PATCH | `/api/users/{id}/activate` | ADMIN only | Activate user |
| PATCH | `/api/users/{id}/deactivate` | ADMIN only | Deactivate user |
| GET | `/api/users/search` | ADMIN, MANAGER | Search users |

### Dashboard & Work Queue
| Method | Endpoint | Roles | Description |
|---|---|---|---|
| GET | `/api/dashboard` | All | Role-scoped dashboard stats |
| GET | `/api/workqueue` | All | Prioritized work queue items |

### Activities
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/activities` | Paginated activity log |
| GET | `/api/activities/recent` | Recent 20 activities |
| GET | `/api/activities/entity/{type}/{id}` | Activities for a specific record |
| GET | `/api/activities/user/{id}` | Activities by a user |
| GET | `/api/activities/search` | Search activity log |

### Reports (all accept `startDate` & `endDate` query params)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/reports/sales/summary` | Sales KPIs |
| GET | `/api/v1/reports/leads/summary` | Lead analytics |
| GET | `/api/v1/reports/customers/summary` | Customer analytics |
| GET | `/api/v1/reports/tasks/summary` | Task analytics |
| GET | `/api/v1/reports/users/performance` | Team performance leaderboard |
| GET | `/api/v1/reports/activities/summary` | Activity analytics |
| GET | `/api/v1/reports/charts/revenue-trend` | Revenue by month (chart data) |
| GET | `/api/v1/reports/charts/pipeline` | Deals by stage (chart data) |
| GET | `/api/v1/reports/charts/lead-status` | Lead status distribution |
| GET | `/api/v1/reports/charts/task-status` | Task status distribution |

---

## 7. Frontend Route Map

| Route | Component | Auth | Notes |
|---|---|---|---|
| `/login` | LoginPage | Public | Redirects to /dashboard if logged in |
| `/register` | RegisterPage | Public | Redirects to /dashboard if logged in |
| `/dashboard` | DashboardPage | ✅ | Role-aware widgets |
| `/tasks` | TasksPage | ✅ | Scoped by role |
| `/leads` | LeadsListPage | ✅ | Paginated list |
| `/leads/new` | CreateLeadPage | ✅ | |
| `/leads/:id` | LeadDetailPage | ✅ | |
| `/leads/:id/edit` | EditLeadPage | ✅ | |
| `/contacts` | ContactsListPage | ✅ | |
| `/contacts/create` | CreateContactPage | ✅ | |
| `/contacts/:id` | ContactDetailPage | ✅ | |
| `/contacts/:id/edit` | EditContactPage | ✅ | |
| `/customers/:id` | CustomerDetailPage | ✅ | No list page — reached via leads/contacts |
| `/deals` | DealsPage | ✅ | Kanban board |
| `/deals/new` | CreateDealPage | ✅ | |
| `/deals/:id` | DealDetailPage | ✅ | |
| `/deals/:id/edit` | EditDealPage | ✅ | |
| `/reports` | ReportsDashboardPage | ✅ | Live backend data |
| `/analytics` | AnalyticsPage | ✅ | Additional charts |
| `/settings` | SettingsPage | ✅ | Own profile |
| `/users` | UsersListPage | ✅ | ADMIN/MANAGER only |
| `/users/create` | CreateUserPage | ✅ | ADMIN only |
| `/users/:id` | UserDetailPage | ✅ | ADMIN/MANAGER |
| `/users/:id/edit` | EditUserPage | ✅ | ADMIN only |
| `*` | Redirect | — | → /dashboard |

---

## 8. Database Schema Overview

All tables support **soft delete** via `is_deleted BOOLEAN` and have full audit columns: `created_at`, `updated_at`, `created_by`, `updated_by`.

| Table | Description | Key Columns |
|---|---|---|
| `users` | System users | `email`, `role`, `enabled`, `is_deleted` |
| `customers` | Customer accounts | `customer_code`, `company_name`, `status`, `assigned_user_id` |
| `contacts` | Contact persons | `first_name`, `last_name`, `customer_id`, `is_primary` |
| `leads` | Sales leads | `lead_code`, `status`, `assigned_to_id`, `converted` |
| `deals` | Sales opportunities | `deal_code`, `stage`, `value`, `probability`, `loss_reason`, `assigned_to_id` |
| `tasks` | Action items | `task_code`, `status`, `priority`, `assigned_to_id`, `due_date` |
| `task_assignment_history` | Task reassignment audit trail | `task_id`, `assigned_to_id`, `assigned_by_id` |
| `activities` | System-wide event log | `entity_type`, `entity_id`, `activity_type`, `performed_by_user_id` |

**Flyway migration files (in order):**
- `V1__initial_schema.sql` — Core users and customers tables
- `V2__seed_admin.sql` — Default admin user
- `V3__contact_module.sql` — Contacts table
- `V4__task_module.sql` — Tasks + assignment history
- `V5__add_contact_code_if_missing.sql` — Contact code column patch
- `V6__alter_tasks_add_contact.sql` — Task-contact relationship
- `V7__lead_management.sql` — Leads table
- `V8__deal_management.sql` — Deals table
- `V9__add_deal_loss_reason.sql` — Loss reason column on deals
- `V10__activity_timeline.sql` — Activities audit log table

---

## 9. Security & Authentication Flow

### JWT Token Flow

```
1. POST /api/auth/login  { email, password }
      ↓
2. Backend validates credentials with BCrypt
      ↓
3. JWT token generated (24h expiry by default)
      ↓
4. Token + user info returned to frontend
      ↓
5. Frontend stores token in localStorage
      ↓
6. Every API request includes: Authorization: Bearer <token>
      ↓
7. Backend JwtAuthenticationFilter validates token on each request
      ↓
8. User details loaded from DB, set in Spring SecurityContext
      ↓
9. @PreAuthorize checks role before executing endpoint logic
```

### CORS Configuration

Configured in `application.yml`. Currently allowed origins:
```
http://localhost:3000
http://localhost:5173
http://127.0.0.1:5173
http://172.26.112.1:5173
http://192.168.10.109:5173
```

To add a new IP (e.g., when your local network IP changes), edit `src/main/resources/application.yml`:
```yaml
app:
  cors:
    allowed-origins: "http://localhost:5173,http://YOUR_NEW_IP:5173"
```
Then restart the backend.

### Token Expiry
| Token Type | Duration |
|---|---|
| Access Token | 24 hours |
| Refresh Token | 7 days |

---

## 10. Running the Project

### Prerequisites
- Java 17 JDK
- MySQL 8 running locally
- Node.js 18+ and npm

### Backend Setup

```bash
cd crm-system/crm-backend

# Configure your DB connection in:
# src/main/resources/application-dev.yml

# Run the backend (Spring Boot will apply Flyway migrations automatically)
# Use your IDE (IntelliJ / Eclipse) to run CrmBackendApplication
# OR with Maven wrapper:
./mvnw spring-boot:run

# Swagger UI:
# http://localhost:8080/swagger-ui/index.html
```

### Frontend Setup

```bash
cd crm-system/crm-frontend

npm install
npm run dev

# App available at:
# http://localhost:5173
```

### Default Admin Credentials

Seeded automatically by `V2__seed_admin.sql`:

| Field | Value |
|---|---|
| Email | `admin@crm.com` |
| Password | `password` |
| Role | `ADMIN` |

> ⚠️ Change the default password immediately in production!

### Creating Additional Users

1. Login as ADMIN at `http://localhost:5173/login`
2. Navigate to **Users** in the sidebar (ADMIN only)
3. Click **Create User**
4. Fill in first name, last name, email, password, and assign a role (ADMIN / MANAGER / SALES / SUPPORT)

---

## Quick Summary

```
CRM Pro
├── 4 Roles:     ADMIN > MANAGER > SALES > SUPPORT
├── 8 Modules:   Leads, Contacts, Deals, Tasks, Customers, Users, Reports, Dashboard
├── Kanban Board with drag-and-drop deal pipeline
├── Loss Reason modal (mandatory) for CLOSED_LOST deals
├── Live Reports dashboard with date-range filtering
├── Role-scoped Work Queue (Tasks + Leads + Deals)
├── Activity Timeline (ADMIN only — logs every system event)
├── JWT authentication with Spring Security role-based API protection
├── Soft-delete across all entities (no data is permanently removed by default)
└── Flyway database migrations (10 versioned scripts)
```
