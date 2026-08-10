DROP TABLE IF EXISTS attendance;
DROP TABLE IF EXISTS attendance_settings;

CREATE TABLE IF NOT EXISTS attendance_settings (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    office_start_time TIME NOT NULL DEFAULT '09:30:00',
    office_end_time TIME NOT NULL DEFAULT '18:30:00',
    working_hours_required DECIMAL(4,2) NOT NULL DEFAULT 9.00,
    late_after_time TIME NOT NULL DEFAULT '09:45:00',
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Seed initial settings using MySQL DUAL and NOT EXISTS
INSERT INTO attendance_settings
(office_start_time, office_end_time, working_hours_required, late_after_time, is_deleted)
SELECT 
    '09:30:00', 
    '18:30:00', 
    9.00, 
    '09:45:00',
    FALSE
FROM DUAL
WHERE NOT EXISTS (
    SELECT 1 
    FROM attendance_settings
);

CREATE TABLE IF NOT EXISTS attendance (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT NOT NULL,
    attendance_date DATE NOT NULL,
    check_in_time TIMESTAMP NULL,
    check_out_time TIMESTAMP NULL,
    working_hours DECIMAL(5,2) DEFAULT 0.00,
    break_hours DECIMAL(5,2) DEFAULT 0.00,
    overtime_hours DECIMAL(5,2) DEFAULT 0.00,
    status VARCHAR(50) NOT NULL,
    work_mode VARCHAR(50) NOT NULL DEFAULT 'OFFICE',
    late_minutes INT DEFAULT 0,
    remarks TEXT,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_attendance_employee 
        FOREIGN KEY (employee_id) 
        REFERENCES employees(id) 
        ON DELETE CASCADE,

    CONSTRAINT uq_employee_date 
        UNIQUE (employee_id, attendance_date)
);

CREATE INDEX idx_attendance_employee_id 
    ON attendance(employee_id);

CREATE INDEX idx_attendance_date 
    ON attendance(attendance_date);

CREATE INDEX idx_attendance_status 
    ON attendance(status);