# CRM Pro — Project Documentation

**Stack:** Spring Boot 3.3 (Java 17) + React 19 + Vite + TypeScript + Tailwind CSS + MySQL  
**Server:** Backend on `http://localhost:8080` | Frontend on `http://localhost:5173`

---

## 1. Project Overview
**CRM Pro** is a full-stack, enterprise-grade Customer Relationship Management system enabling sales teams, managers, and support staff to manage the customer lifecycle (lead capture, deal negotiation, and post-sale support).

### Core Features
- **Role-Based Access Control**: ADMIN (full access), MANAGER (team data), SALES (own pipeline), SUPPORT (read-only / tasks).
- **Kanban Board**: Drag-and-drop pipeline management for Deals.
- **Work Queue**: Prioritized list of assigned Tasks and Leads.
- **Reporting & Analytics**: Dashboards with sales metrics and data visualization.
- **Lead Conversion**: Seamless workflow to convert qualified leads into customers.
- **Activity Timeline**: System-wide audit log for all entity changes.

---

## 2. Tech Stack

- **Backend**: Spring Boot 3.3.0, Spring Security + JWT, Spring Data JPA, Hibernate, Flyway, MySQL 8.
- **Frontend**: React 19, Vite 5, TypeScript, Tailwind CSS, React Router v6, Axios, Recharts.

---

## 3. Database Schema Overview
Entities are soft-deleted (`is_deleted`) and audited (`created_at`, `updated_at`, etc.). 

Key tables: `users`, `customers`, `contacts`, `leads`, `deals`, `tasks`, `task_assignment_history`, `activities`.

---

## 4. Setup & Running the Project

### Prerequisites
- Java 17 JDK
- MySQL 8 running locally
- Node.js 18+

### Backend Setup
```bash
cd crm-backend
./mvnw spring-boot:run
```
*(Swagger UI available at `http://localhost:8080/swagger-ui/index.html`)*

### Frontend Setup
```bash
cd crm-frontend
npm install
npm run dev
```

### Default Admin Login
- **Email:** `admin@crm.com`
- **Password:** `password`

---

## 5. Role-by-Role Capability Matrix

| Feature | ADMIN | MANAGER | SALES | SUPPORT |
|---|:---:|:---:|:---:|:---:|
| Login / Logout | ✅ | ✅ | ✅ | ✅ |
| Dashboard (full stats) | ✅ | ✅ | limited | limited |
| Work Queue | ✅ all | ✅ team | ✅ own | ✅ own |
| View Leads | ✅ | ✅ | ✅ | ✅ |
| Create / Edit Leads | ✅ | ✅ | ✅ | ❌ |
| Convert Lead → Customer | ✅ | ✅ | ❌ | ❌ |
| View Contacts | ✅ | ✅ | ✅ | ✅ |
| Create / Edit Contacts | ✅ | ✅ | ✅ | ❌ |
| View Deals (Kanban) | ✅ | ✅ | ✅ | ✅ read |
| Create / Edit Deals | ✅ | ✅ | ✅ | ❌ |
| Move Deal Stage | ✅ | ✅ | ✅ | ❌ |
| View Tasks | ✅ all | ✅ team | ✅ own | ✅ own |
| Create / Edit Tasks | ✅ | ✅ | ✅ | ❌ |
| Update Task Status | ✅ | ✅ | ✅ | ✅ own |
| View Customers | ✅ | ✅ | ✅ | ✅ |
| Create / Edit Customers | ✅ | ✅ | ✅ | ❌ |
| User Management | ✅ | ❌ | ❌ | ❌ |
| Reports & Analytics | ✅ full | ✅ full | ✅ scoped | ❌ |
