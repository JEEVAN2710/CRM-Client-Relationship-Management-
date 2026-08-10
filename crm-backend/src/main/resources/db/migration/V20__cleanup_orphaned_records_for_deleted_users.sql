-- =========================================================
-- V20: Cleanup orphaned records for deleted users
-- =========================================================

-- 1. Soft delete users: modi@gmail.com, rahul@gmail.com, amit@gmail.com
UPDATE users 
SET is_deleted = TRUE 
WHERE LOWER(email) IN ('modi@gmail.com', 'rahul@gmail.com', 'amit@gmail.com');

-- 2. Soft delete employees matching deleted emails or deleted user_ids
UPDATE employees 
SET is_deleted = TRUE 
WHERE LOWER(email) IN ('modi@gmail.com', 'rahul@gmail.com', 'amit@gmail.com')
   OR user_id IN (SELECT id FROM users WHERE is_deleted = TRUE);

-- 3. Soft delete leave requests for deleted employees or non-existent employees
UPDATE leave_requests 
SET is_deleted = TRUE 
WHERE employee_id IN (SELECT id FROM employees WHERE is_deleted = TRUE)
   OR employee_id NOT IN (SELECT id FROM employees);

-- 4. Soft delete leave balances for deleted employees or non-existent employees
UPDATE leave_balances 
SET is_deleted = TRUE 
WHERE employee_id IN (SELECT id FROM employees WHERE is_deleted = TRUE)
   OR employee_id NOT IN (SELECT id FROM employees);

-- 5. Soft delete HR tasks for deleted employees or non-existent employees
UPDATE hr_tasks 
SET is_deleted = TRUE 
WHERE assignee_id IN (SELECT id FROM employees WHERE is_deleted = TRUE)
   OR assignee_id NOT IN (SELECT id FROM employees);

-- 6. Clean up leave approval history referencing deleted requests or deleted employees
DELETE FROM leave_approval_history 
WHERE leave_request_id IN (SELECT id FROM leave_requests WHERE is_deleted = TRUE)
   OR approver_id IN (SELECT id FROM employees WHERE is_deleted = TRUE);
