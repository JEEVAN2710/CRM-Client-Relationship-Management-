-- V7__lead_management.sql
-- Migration for Lead Management Module

CREATE TABLE leads (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    lead_code VARCHAR(20) NOT NULL UNIQUE,
    company_name VARCHAR(100) NOT NULL,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    website VARCHAR(150),
    industry VARCHAR(50),
    lead_source VARCHAR(30) NOT NULL,
    estimated_value DECIMAL(15,2),
    assigned_to_id BIGINT,
    status VARCHAR(30) NOT NULL,
    rating VARCHAR(30),
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    description TEXT,
    converted BOOLEAN NOT NULL DEFAULT FALSE,
    converted_date TIMESTAMP,
    converted_customer_id BIGINT,
    
    -- Base Entity Auditing Fields
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Constraints and Indices
    CONSTRAINT fk_lead_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id),
    CONSTRAINT fk_lead_converted_customer FOREIGN KEY (converted_customer_id) REFERENCES customers(id)
);

CREATE INDEX idx_lead_code ON leads(lead_code);
CREATE INDEX idx_lead_email ON leads(email);
CREATE INDEX idx_lead_status ON leads(status);
CREATE INDEX idx_lead_assigned_to ON leads(assigned_to_id);
CREATE INDEX idx_lead_converted ON leads(converted);
