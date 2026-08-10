-- V26__seed_test_accounts.sql
-- Insert 3 test accounts for testing features: Project Manager, Team Lead, and Software Engineer

INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Tester', 'PM', 'tester.pm@crm.com', '+1000000004', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'PROJECT_MANAGER', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'tester.pm@crm.com');

INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Tester', 'TeamLead', 'tester.teamlead@crm.com', '+1000000005', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'TEAM_LEAD', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'tester.teamlead@crm.com');

INSERT INTO users (first_name, last_name, email, phone, password, role, enabled, created_at, is_deleted)
SELECT 'Tester', 'SE', 'tester.se@crm.com', '+1000000006', '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', 'EMPLOYEE', TRUE, NOW(), FALSE
FROM DUAL WHERE NOT EXISTS (SELECT 1 FROM users WHERE email = 'tester.se@crm.com');

-- Sync to employees
INSERT INTO employees (employee_code, user_id, first_name, last_name, email, phone, department, designation, employment_type, employment_status, joining_date, created_at, is_deleted)
SELECT 
    CONCAT('EMP-', LPAD(id, 6, '0')), id, first_name, last_name, email, phone, 'Engineering',
    CASE 
        WHEN role = 'PROJECT_MANAGER' THEN 'Project Manager'
        WHEN role = 'TEAM_LEAD' THEN 'Team Lead'
        WHEN role = 'EMPLOYEE' THEN 'Software Engineer'
        ELSE REPLACE(role, '_', ' ')
    END,
    'FULL_TIME', 'ACTIVE', CURDATE(), NOW(), FALSE
FROM users u
WHERE email IN ('tester.pm@crm.com', 'tester.teamlead@crm.com', 'tester.se@crm.com')
AND NOT EXISTS (SELECT 1 FROM employees e WHERE e.user_id = u.id);
