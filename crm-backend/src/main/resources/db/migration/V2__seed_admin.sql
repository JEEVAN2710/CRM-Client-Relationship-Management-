-- ====================================================
-- V2__seed_admin.sql
-- Database Migration Script for Initial Default Admin User
-- ====================================================

-- Insert default admin user if no admin exists
INSERT INTO users (
    first_name,
    last_name,
    email,
    phone,
    password,
    role,
    enabled,
    created_at,
    is_deleted
)
SELECT 
    'System',
    'Admin',
    'admin@crm.com',
    '+1234567890',
    '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a', -- BCrypt encoded password 'password'
    'ADMIN',
    TRUE,
    NOW(),
    FALSE
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'admin@crm.com'
);
