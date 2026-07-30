-- V8__deal_management.sql
-- Migration for Deal (Opportunity) Management Module

CREATE TABLE deals (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    deal_code VARCHAR(20) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    description TEXT,
    customer_id BIGINT NOT NULL,
    contact_id BIGINT,
    value DECIMAL(15,2) NOT NULL,
    probability INT NOT NULL DEFAULT 0,
    expected_revenue DECIMAL(15,2) NOT NULL,
    stage VARCHAR(30) NOT NULL DEFAULT 'PROSPECTING',
    close_date DATE,
    actual_close_date DATE,
    assigned_to_id BIGINT,
    status VARCHAR(30) NOT NULL DEFAULT 'ACTIVE',
    
    -- Base Entity Auditing Fields
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(50),
    updated_by VARCHAR(50),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    
    -- Constraints and Indices
    CONSTRAINT fk_deal_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_deal_contact FOREIGN KEY (contact_id) REFERENCES contacts(id),
    CONSTRAINT fk_deal_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id)
);

CREATE INDEX idx_deal_code ON deals(deal_code);
CREATE INDEX idx_deal_stage ON deals(stage);
CREATE INDEX idx_deal_customer ON deals(customer_id);
CREATE INDEX idx_deal_assigned_to ON deals(assigned_to_id);
