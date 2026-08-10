ALTER TABLE users MODIFY COLUMN role VARCHAR(50) NOT NULL;
UPDATE users SET role = 'CRM_MANAGER' WHERE role = 'SALES_MANAGER';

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
    'HR',
    'Executive',
    'hr.executive@crm.com',
    '+1234567891',
    '$2a$10$8.UnVuG9HHgffUDAlk8qfOuVGkqRzgVymGe07xd00DMxs.AQubh4a',
    'HR_EXECUTIVE',
    TRUE,
    NOW(),
    FALSE
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE email = 'hr.executive@crm.com'
);

CREATE TABLE hr_work_queue (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    description TEXT,
    assigned_to_id BIGINT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_hr_wq_assigned_to FOREIGN KEY (assigned_to_id) REFERENCES users(id)
);
