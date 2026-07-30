# CRM Database Architecture & SQL Schema Documentation

This document provides a comprehensive breakdown of the relational database architecture, schema design, primary keys, foreign keys, relationships, indexing, and soft-delete audit patterns used in the Enterprise CRM system.

---

## 1. High-Level Database Overview

- **Database Engine**: MySQL 8.0+ / H2 (Development & Testing) with `InnoDB` storage engine and `utf8mb4_unicode_ci` character encoding.
- **Migration & Versioning**: Managed via **Flyway DB** (`db/migration/V1` to `V10`).
- **Object-Relational Mapping**: **Spring Data JPA / Hibernate**.
- **Auditing & Lifecycle**: Every core entity extends `BaseEntity` providing automatic timestamps (`created_at`, `updated_at`), user auditing (`created_by`, `updated_by`), and soft deletion (`is_deleted`).

---

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o{ CUSTOMERS : "manages (assigned_user_id)"
    USERS ||--o{ LEADS : "assigned to (assigned_to_id)"
    USERS ||--o{ DEALS : "assigned to (assigned_to_id)"
    USERS ||--o{ TASKS : "assigned to (assigned_to_id)"
    USERS ||--o{ ACTIVITIES : "performs (performed_by_user_id)"
    
    CUSTOMERS ||--o{ CONTACTS : "has (customer_id)"
    CUSTOMERS ||--o{ TASKS : "relates to (customer_id)"
    CUSTOMERS ||--o{ DEALS : "relates to (customer_id)"
    CUSTOMERS ||--o{ LEADS : "converted to (converted_customer_id)"
    
    CONTACTS ||--o{ DEALS : "associated with (contact_id)"
    CONTACTS ||--o{ TASKS : "associated with (contact_id)"
    
    TASKS ||--o{ TASK_ASSIGNMENT_HISTORY : "tracks history (task_id)"
    USERS ||--o{ TASK_ASSIGNMENT_HISTORY : "assigned by/to"
```

---

## 3. Table Schemas, Primary Keys & Foreign Keys

### 3.1. `users` Table
Stores system users, credentials, roles, and status.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique user identifier |
| `first_name` | `VARCHAR(50)` | `NOT NULL` | First name (max 15 in UI) |
| `last_name` | `VARCHAR(50)` | `NOT NULL` | Last name (max 15 in UI) |
| `email` | `VARCHAR(100)` | `NOT NULL`, **UNIQUE** | User login email |
| `phone` | `VARCHAR(20)` | `NULLABLE` | Phone number (10 digits) |
| `password` | `VARCHAR(255)` | `NOT NULL` | BCrypt hashed password |
| `role` | `VARCHAR(20)` | `NOT NULL` | Enum: `ADMIN`, `MANAGER`, `SALES`, `SUPPORT` |
| `enabled` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Account active flag |
| `created_at` | `DATETIME` / `TIMESTAMP` | `NOT NULL` | Record creation timestamp |
| `updated_at` | `DATETIME` / `TIMESTAMP` | `NULLABLE` | Record last updated timestamp |
| `created_by` | `VARCHAR(255)` | `NULLABLE` | User who created record |
| `updated_by` | `VARCHAR(255)` | `NULLABLE` | User who updated record |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Indexes**:
  - `PRIMARY KEY (id)`
  - `UNIQUE INDEX (email)`
  - `INDEX idx_user_email (email)`

---

### 3.2. `customers` Table
Stores enterprise client companies and accounts.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique customer ID |
| `customer_code` | `VARCHAR(20)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `CUST-1001`) |
| `company_name` | `VARCHAR(150)` | `NOT NULL` | Name of the company |
| `contact_person` | `VARCHAR(100)` | `NOT NULL` | Primary point of contact |
| `email` | `VARCHAR(150)` | `NOT NULL`, **UNIQUE** | Company email address |
| `phone` | `VARCHAR(20)` | `NULLABLE` | Company phone number |
| `assigned_user_id` | `BIGINT` | **FOREIGN KEY** -> `users(id)` | User managing this account |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'PROSPECT'` | Enum: `PROSPECT`, `ACTIVE`, `INACTIVE` |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Foreign Keys**:
  - `CONSTRAINT fk_customer_assigned_user FOREIGN KEY (assigned_user_id) REFERENCES users(id) ON DELETE SET NULL`
- **Indexes**:
  - `INDEX idx_customer_code (customer_code)`
  - `INDEX idx_customer_email (email)`
  - `INDEX idx_customer_company (company_name)`

---

### 3.3. `contacts` Table
Stores individual stakeholders and business contacts linked to customers.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique contact ID |
| `contact_code` | `VARCHAR(20)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `CNT-E1001`) |
| `first_name` | `VARCHAR(50)` | `NOT NULL` | Contact first name |
| `last_name` | `VARCHAR(50)` | `NOT NULL` | Contact last name |
| `email` | `VARCHAR(150)` | `NULLABLE` | Contact email address |
| `phone` | `VARCHAR(20)` | `NULLABLE` | Phone number |
| `customer_id` | `BIGINT` | **FOREIGN KEY** -> `customers(id)`, `NOT NULL` | Associated customer company |
| `is_primary_contact`| `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Is primary customer contact |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Foreign Keys**:
  - `CONSTRAINT fk_contact_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE`
- **Indexes**:
  - `INDEX idx_contact_email (email)`
  - `INDEX idx_contact_customer (customer_id)`
  - `INDEX idx_contact_names (first_name, last_name)`

---

### 3.4. `leads` Table
Stores sales prospects before conversion into active customers/deals.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique lead ID |
| `lead_code` | `VARCHAR(20)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `LD-E1001`) |
| `company_name` | `VARCHAR(100)` | `NOT NULL` | Lead company name |
| `first_name` | `VARCHAR(50)` | `NOT NULL` | Prospect first name |
| `last_name` | `VARCHAR(50)` | `NOT NULL` | Prospect last name |
| `email` | `VARCHAR(100)` | `NOT NULL` | Prospect email |
| `phone` | `VARCHAR(20)` | `NOT NULL` | Prospect phone |
| `status` | `VARCHAR(30)` | `NOT NULL` | Enum: `NEW`, `CONTACTED`, `QUALIFIED`, `LOST`, `CONVERTED` |
| `estimated_value` | `DECIMAL(15,2)`| `NULLABLE` | Estimated financial value |
| `assigned_to_id` | `BIGINT` | **FOREIGN KEY** -> `users(id)` | Sales/Support representative |
| `converted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Is converted to customer |
| `converted_customer_id`| `BIGINT` | **FOREIGN KEY** -> `customers(id)` | Converted customer reference |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Foreign Keys**:
  - `CONSTRAINT fk_lead_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id)`
  - `CONSTRAINT fk_lead_converted_customer FOREIGN KEY (converted_customer_id) REFERENCES customers(id)`
- **Indexes**:
  - `INDEX idx_lead_code (lead_code)`
  - `INDEX idx_lead_email (email)`
  - `INDEX idx_lead_status (status)`
  - `INDEX idx_lead_assigned_to (assigned_to_id)`

---

### 3.5. `deals` Table
Stores sales opportunities and pipeline progression.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique deal ID |
| `deal_code` | `VARCHAR(20)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `DL-E1001`) |
| `title` | `VARCHAR(150)` | `NOT NULL` | Opportunity title |
| `customer_id` | `BIGINT` | **FOREIGN KEY** -> `customers(id)`, `NOT NULL` | Client company |
| `contact_id` | `BIGINT` | **FOREIGN KEY** -> `contacts(id)` | Contact person |
| `value` | `DECIMAL(15,2)`| `NOT NULL` | Deal monetary value ($) |
| `probability` | `INT` | `NOT NULL`, `DEFAULT 0` | Win probability percentage (0-100) |
| `expected_revenue` | `DECIMAL(15,2)`| `NOT NULL` | `value * probability / 100` |
| `stage` | `VARCHAR(30)` | `NOT NULL` | Enum: `PROSPECTING`, `PROPOSAL`, `NEGOTIATION`, `CLOSED_WON`, `CLOSED_LOST` |
| `status` | `VARCHAR(30)` | `NOT NULL`, `DEFAULT 'ACTIVE'` | Enum: `ACTIVE`, `CLOSED` |
| `assigned_to_id` | `BIGINT` | **FOREIGN KEY** -> `users(id)` | Assigned Sales/Support rep |
| `loss_reason` | `VARCHAR(255)`| `NULLABLE` | Mandatory when `CLOSED_LOST` |
| `close_date` | `DATE` | `NULLABLE` | Target close date (future date) |
| `actual_close_date` | `DATE` | `NULLABLE` | Actual date deal was closed |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Foreign Keys**:
  - `CONSTRAINT fk_deal_customer FOREIGN KEY (customer_id) REFERENCES customers(id)`
  - `CONSTRAINT fk_deal_contact FOREIGN KEY (contact_id) REFERENCES contacts(id)`
  - `CONSTRAINT fk_deal_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id)`
- **Indexes**:
  - `INDEX idx_deal_code (deal_code)`
  - `INDEX idx_deal_stage (stage)`
  - `INDEX idx_deal_customer (customer_id)`
  - `INDEX idx_deal_assigned_to (assigned_to_id)`

---

### 3.6. `tasks` Table
Stores work items, tickets, and tasks.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique task ID |
| `task_code` | `VARCHAR(20)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `TSK-1001`) |
| `title` | `VARCHAR(150)` | `NOT NULL` | Task title |
| `task_type` | `VARCHAR(20)` | `NOT NULL` | Task type category |
| `priority` | `VARCHAR(20)` | `NOT NULL` | Enum: `LOW`, `MEDIUM`, `HIGH`, `URGENT` |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'NEW'` | Enum: `NEW`, `ASSIGNED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED` |
| `due_date` | `DATE` | `NOT NULL` | Target completion date |
| `customer_id` | `BIGINT` | **FOREIGN KEY** -> `customers(id)`, `NOT NULL` | Associated customer |
| `assigned_to_id` | `BIGINT` | **FOREIGN KEY** -> `users(id)`, `NOT NULL` | Assigned representative |
| `contact_id` | `BIGINT` | **FOREIGN KEY** -> `contacts(id)` | Associated contact |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Foreign Keys**:
  - `CONSTRAINT fk_task_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE`
  - `CONSTRAINT fk_task_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id) ON DELETE RESTRICT`
  - `CONSTRAINT fk_task_contact FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE SET NULL`

---

### 3.7. `activities` Table
Stores audit trail and activity log items rendered in the Activity Timeline.

| Column Name | Data Type | Constraints | Description |
| :--- | :--- | :--- | :--- |
| **`id`** | `BIGINT` | **PRIMARY KEY**, `AUTO_INCREMENT` | Unique activity ID |
| `activity_code` | `VARCHAR(50)` | `NOT NULL`, **UNIQUE** | Formatted code (e.g. `ACT-E1001`) |
| `entity_type` | `VARCHAR(50)` | `NOT NULL` | Entity: `DEAL`, `LEAD`, `TASK`, `CONTACT`, `CUSTOMER` |
| `entity_id` | `BIGINT` | `NOT NULL` | Foreign entity record ID |
| `activity_type` | `VARCHAR(50)` | `NOT NULL` | Enum: `CREATE`, `UPDATE`, `DELETE`, `STATUS_CHANGE`, `ASSIGN` |
| `title` | `VARCHAR(255)` | `NOT NULL` | Brief activity summary |
| `performed_by_user_id`| `BIGINT` | `NULLABLE` | User who performed action |
| `severity` | `VARCHAR(20)` | `NOT NULL` | Enum: `INFO`, `SUCCESS`, `WARNING`, `ERROR` |
| `created_at` | `TIMESTAMP` | `NOT NULL` | Activity timestamp |
| `is_deleted` | `BOOLEAN` | `NOT NULL`, `DEFAULT FALSE` | Soft delete flag |

- **Indexes**:
  - `INDEX idx_activities_entity (entity_type, entity_id)`
  - `INDEX idx_activities_user (performed_by_user_id)`
  - `INDEX idx_activities_created_at (created_at DESC)`

---

## 4. Key Architectural Patterns & Conventions

1. **Primary Key Strategy**: All tables use auto-incremented 64-bit integers (`BIGINT AUTO_INCREMENT PRIMARY KEY`) for optimal indexing performance.
2. **Business Identifiers**: Every domain entity contains a unique indexed business code (e.g. `customer_code`, `lead_code`, `deal_code`, `task_code`, `activity_code`) used for user-facing references.
3. **Soft Delete Architecture**: Records are never hard-deleted during standard CRM operations. Setting `is_deleted = true` preserves relational integrity while hiding deleted entities using Hibernate `@SQLRestriction("is_deleted = false")`.
4. **Calculated Formulas**:
   - `expected_revenue` = `value * probability / 100` (auto-calculated on JPA `@PrePersist`/`@PreUpdate`).
   - `totalRevenue` = `SUM(CASE WHEN stage = 'CLOSED_WON' THEN value ELSE 0 END)`.
   - `pipelineValue` = `SUM(CASE WHEN status != 'CLOSED' THEN value ELSE 0 END)`.
   - `winRate` = `(wonDeals / (wonDeals + lostDeals)) * 100`.
