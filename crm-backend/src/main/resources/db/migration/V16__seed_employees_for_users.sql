-- =========================================================
-- V16: Sync existing Users to Employees table
-- =========================================================

INSERT INTO employees (
    employee_code,
    user_id,
    first_name,
    last_name,
    email,
    phone,
    department,
    designation,
    employment_type,
    employment_status,
    joining_date,
    created_at,
    is_deleted
)
SELECT 
    CONCAT('EMP-', LPAD(id, 6, '0')),
    id,
    first_name,
    last_name,
    email,
    phone,
    'System',
    REPLACE(role, '_', ' '),
    'FULL_TIME',
    'ACTIVE',
    CURDATE(),
    NOW(),
    FALSE
FROM users u
WHERE NOT EXISTS (
    SELECT 1 FROM employees e WHERE e.user_id = u.id
);
