-- =========================================================
-- V13: HR Workspace - Employee Management
-- =========================================================

-- Rename existing MANAGER role to SALES_MANAGER
ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL;
UPDATE users SET role = 'SALES_MANAGER' WHERE role = 'MANAGER';

-- Create employees table
CREATE TABLE employees (
    id BIGINT NOT NULL AUTO_INCREMENT,
    employee_code VARCHAR(20) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL UNIQUE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    department VARCHAR(100),
    designation VARCHAR(100),
    reporting_manager_id BIGINT,
    employment_type VARCHAR(20) NOT NULL DEFAULT 'FULL_TIME',
    joining_date DATE,
    employment_status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    date_of_birth DATE,
    gender VARCHAR(20),
    blood_group VARCHAR(10),
    emergency_contact_name VARCHAR(100),
    emergency_contact_phone VARCHAR(20),
    address VARCHAR(255),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    profile_photo VARCHAR(500),
    created_at DATETIME(6) NOT NULL,
    updated_at DATETIME(6),
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (id),
    INDEX idx_employee_code (employee_code),
    INDEX idx_employee_user_id (user_id),
    INDEX idx_employee_status (employment_status),
    INDEX idx_employee_department (department),
    INDEX idx_employee_manager (reporting_manager_id),
    CONSTRAINT fk_employee_user FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT fk_employee_manager FOREIGN KEY (reporting_manager_id) REFERENCES employees(id)
);
