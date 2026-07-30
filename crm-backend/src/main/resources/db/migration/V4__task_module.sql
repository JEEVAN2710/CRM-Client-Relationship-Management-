-- ====================================================
-- V4__task_module.sql
-- Database Migration Script for Task Management Module
-- ====================================================

-- 1. TASKS TABLE
CREATE TABLE IF NOT EXISTS tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_code VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    task_type VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW',
    start_date DATE NOT NULL,
    due_date DATE NOT NULL,
    completed_date DATETIME,
    estimated_hours DOUBLE,
    actual_hours DOUBLE,
    customer_id BIGINT NOT NULL,
    assigned_to_id BIGINT NOT NULL,
    remarks TEXT,
    created_at DATETIME NOT NULL,
    updated_at DATETIME,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_task_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
    CONSTRAINT fk_task_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users (id) ON DELETE RESTRICT,
    INDEX idx_task_code (task_code),
    INDEX idx_task_customer (customer_id),
    INDEX idx_task_assigned_to (assigned_to_id),
    INDEX idx_task_status (status),
    INDEX idx_task_priority (priority),
    INDEX idx_task_type (task_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. TASK ASSIGNMENT HISTORY TABLE
CREATE TABLE IF NOT EXISTS task_assignment_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    assigned_by_id BIGINT NOT NULL,
    assigned_to_id BIGINT NOT NULL,
    previous_assignee_id BIGINT,
    assignment_reason VARCHAR(500),
    assigned_at DATETIME NOT NULL,
    CONSTRAINT fk_history_task FOREIGN KEY (task_id) REFERENCES tasks (id) ON DELETE CASCADE,
    CONSTRAINT fk_history_assigned_by FOREIGN KEY (assigned_by_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_history_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users (id) ON DELETE RESTRICT,
    CONSTRAINT fk_history_prev_assignee FOREIGN KEY (previous_assignee_id) REFERENCES users (id) ON DELETE SET NULL,
    INDEX idx_history_task (task_id),
    INDEX idx_history_assigned_to (assigned_to_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
