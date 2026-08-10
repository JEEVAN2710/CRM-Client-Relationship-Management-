-- ====================================================
-- V14__seed_roles_users.sql
-- Seed script for default role users for testing
-- ====================================================

-- 1. Insert Sales Manager
INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Sales', 'Manager', 'sales.manager@crm.com', '+1987654321', '$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SALES_MANAGER', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'sales.manager@crm.com');

-- 2. Insert Sales Rep
INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Sales', 'Rep', 'sales.rep@crm.com', '+1987654322', '$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SALES', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'sales.rep@crm.com');

-- 3. Insert Support Rep
INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Support', 'Rep', 'support.rep@crm.com', '+1987654323', '$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'SUPPORT', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'support.rep@crm.com');

-- 4. Insert HR Manager
INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'HR', 'Manager', 'hr.manager@crm.com', '+1987654324', '$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'HR_MANAGER', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'hr.manager@crm.com');
