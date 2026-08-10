# Enterprise CRM & HR System

A multi-module enterprise platform combining Customer Relationship Management (CRM), Human Resources (HR) Operations, and Personal Productivity Workspaces. Built with **Spring Boot 3.3.0 (Java 17)** and **React 19 (TypeScript + Vite)**.

---

## 🏗️ System Overview & Module Architecture

```
crm-system/
├── crm-backend/             # Spring Boot 3 Java Backend
│   ├── src/main/java/       # Business logic, entities, REST & WebSocket controllers
│   └── src/main/resources/  # Configuration & Flyway database migration scripts (V1-V20)
└── crm-frontend/            # React 19 + TypeScript + Vite Frontend
    └── src/                 # Design system, feature pages, STOMP client, layouts
```

---

## ⚡ Core Concepts & Technologies Applied

### 1. Real-time STOMP WebSockets (`ws://localhost:8080/ws`)
- **Backend**: Configured via `WebSocketConfig.java` and `RealtimeEventPublisher.java`. Emits real-time events over STOMP topics:
  - `/topic/hr-leave` -> Broadcasts `LEAVE_APPLIED`, `LEAVE_MANAGER_APPROVED`, `LEAVE_HR_APPROVED`.
  - `/topic/hr-tasks` -> Broadcasts `TASK_CREATED`, `TASK_UPDATED`, `TASK_STATUS_UPDATED`.
  - `/topic/notifications` -> Broadcasts `NOTIFICATION_CREATED`.
- **Frontend**: Managed via `websocketService.ts` using `@stomp/stompjs`. Automatically subscribes UI components (`MyLeavePage`, `ManagerLeaveApprovalPage`, `HrWorkQueuePage`, `NotificationDropdown`) to keep data synchronized across active browser windows without manual page reloads.

### 2. Database Versioning & Cascade Soft Deletion (Flyway V1 – V20)
- **Schema Management**: Flyway handles 20 versioned migrations (`V1` through `V20`). Schema validation is enforced at startup (`spring.jpa.hibernate.ddl-auto=validate`).
- **Orphan Prevention & Cascading Cleanup**: `V20__cleanup_orphaned_records_for_deleted_users.sql` and service-level handlers in `UserServiceImpl` / `EmployeeServiceImpl` ensure that deleting a user soft-deletes linked employee records, leave balances, leave requests, and assigned HR tasks.

### 3. Leave Accrual & Dynamic Approval Engine
- **Base Accrual Calculation**: Base 1.75 paid leaves per month, credited on the 1st of each month.
- **Formula**: `Available Balance = (Base Accrual) - (Sum of Approved Leave Days)`.
- **Multi-Stage Workflow**: Employee applies -> `PENDING_MANAGER` -> Manager Approves -> `PENDING_HR` -> HR Approves -> `APPROVED`.

### 4. Dynamic Analytics & Multi-Format Reporting Engine
- **Dynamic Recharts Integration**: Interactive charts for Headcount by Department, Hiring vs. Leave Trends, and Employment Status Breakdown (`HrReportsPage.tsx`).
- **Multi-Format Export Engine**: One-click client-side exports to **PDF** (`jsPDF` + `jspdf-autotable`), **Excel** (`xlsx`), and **CSV** (`PapaParse`).

---

## 🚀 How to Run the Project

### 1. Backend Startup
```powershell
cd crm-backend
mvn spring-boot:run
```
- **REST Port**: `http://localhost:8080`
- **Swagger Documentation**: `http://localhost:8080/swagger-ui.html`

### 2. Frontend Startup
```powershell
cd crm-frontend
npm install
npm run dev
```
- **App URL**: `http://localhost:5173`

---

## 📊 Module Status & Implemented Modules

### ✔️ Implemented & Verified
- **Authentication & Authorization**: JWT token logic, Bcrypt encryption, Role-Based Access Control (RBAC).
- **Workspace Management**: Context-switched HR and CRM dashboards.
- **HR Management**: Complete Employee lifecycle (Departments, Designations, Roles).
- **Attendance & Leave Management**: Check In/Out, Accruals, Approval workflows, Attendance History.
- **CRM (Customer Relationship Management)**: Leads, Contacts, Deals, Pipelines, Sales metrics.
- **Project Workspace**: Projects, Teams, Milestones, Project Tasks, Sprint Management, Backlog, Kanban Board, Gantt Chart.
- **Issue Tracking System**: Complete Enterprise Issue & Bug Tracking Module with Kanban Boards, List Views, Attachments, Comments, and Auto-generated Codes.
- **Productivity Workspaces**: Tasks, Task Assignments, Meetings, Scheduling, Calendar Integrations.
- **Global Systems**: Real-time STOMP Notifications, Activity Logs, Reports, Settings.

### 🚀 Future Modules
- **Payroll (Planned)**: Scheduled for a future phase.

---

## 🔄 Core Flows

### Authentication Flow
Client sends `POST /api/auth/login` -> Server validates credentials against DB -> Issues JWT -> Client stores JWT locally and attaches as Bearer token to protected API requests.

### Workspace Flow
Users assigned multiple roles (e.g., `CRM_MANAGER` and `HR_MANAGER`) utilize the Workspace toggle on the UI to swap contexts. Unrelated Sidebar groups (like "Sales" in "HR" mode) disappear automatically to prevent clutter.

### HR Flows (Employee, Attendance, Leave)
1. **Employee Flow**: HR Admins create profiles. Database triggers `V20` ensure strict cascade cleanup if a profile is deleted.
2. **Attendance Flow**: Employee clicks 'Check In/Out'. The UI leverages real-time date matching to enforce boundaries.
3. **Leave Flow**: Employee submits application -> Validated against `Available Balance` -> State moves to `PENDING_MANAGER` -> Broadcasts to WebSocket `/topic/hr-leave`.

### CRM Flows (Lead, Deal, Task, Meeting)
1. **Lead & Deal Flow**: Marketing creates a Lead -> Qualifies -> Converts to Contact & Deal. Deal progresses through the Kanban pipeline (Lead In -> Negotiation -> Won/Lost).
2. **Task Flow**: Manager assigns task -> Subscribes to `/topic/hr-tasks` -> Assignee moves task to `COMPLETED` -> Real-time status update fires globally.
3. **Meeting Flow**: Users schedule meetings in the Calendar -> Validates conflicting time ranges -> Broadcasts invites.

---

## 🔒 Security & RBAC
- **Authentication**: JWT stateless authentication with short-lived tokens and `/refresh` endpoints.
- **Authorization**: Granular `@PreAuthorize` guards limit controller execution strictly to `ADMIN`, `HR_MANAGER`, or `CRM_MANAGER` where appropriate.
- **Protection**: Parameterized JPA repositories eliminate SQL injection vectors. CORS explicitly filters incoming origins. Cross-Site Scripting (XSS) is mitigated strictly by React's standard HTML escaping.

---

## 💾 Database Schema & Migrations
- **Database**: MySQL 8.0+
- **Versioning**: Enforced natively by Flyway (`V1` to `V22`).
- **Core Entities**: 
  - `users`, `employees`
  - `leads`, `contacts`, `deals`
  - `attendances`, `leaves`
  - `tasks`, `meetings`, `notifications`

---

## 🛠️ Testing & Troubleshooting

### Testing Scope
- Tested across Role-Based scenarios ensuring `SALES_EXECUTIVE` cannot reach `/dashboard2` (Admin Command Center).
- Tested bounds: Text limiters restrict all descriptions to 500 chars, Usernames to 20 chars, and Passwords to 16 chars.

### Common Issues
1. **Port 8080 already in use**: Kill the zombie Java process before starting the backend.
2. **Flyway Validation Error**: Drop the database and restart the application if migration checksums conflict during development.

