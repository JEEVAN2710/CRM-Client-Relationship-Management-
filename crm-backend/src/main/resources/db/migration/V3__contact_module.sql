-- ====================================================
-- V3__contact_module.sql
-- Database Migration Script for Contact Management Module
-- ====================================================

CREATE TABLE IF NOT EXISTS contacts (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    contact_code VARCHAR(20) NOT NULL UNIQUE,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    designation VARCHAR(100),
    department VARCHAR(100),
    email VARCHAR(150),
    phone VARCHAR(20),
    mobile VARCHAR(20),
    linkedin_url VARCHAR(255),
    birthday DATE,
    preferred_communication VARCHAR(20) DEFAULT 'EMAIL',
    is_primary BOOLEAN NOT NULL DEFAULT FALSE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    notes TEXT,
    customer_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT fk_contact_customer FOREIGN KEY (customer_id) REFERENCES customers (id) ON DELETE CASCADE,
    INDEX idx_contact_code (contact_code),
    INDEX idx_contact_email (email),
    INDEX idx_contact_customer (customer_id),
    INDEX idx_contact_names (first_name, last_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
