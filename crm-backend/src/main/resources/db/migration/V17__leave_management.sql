CREATE TABLE leave_balances (
                                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                employee_id BIGINT NOT NULL,
                                paid_leave_balance DECIMAL(5,2) DEFAULT 0.0,
                                unpaid_leave_taken DECIMAL(5,2) DEFAULT 0.0,
                                year INT NOT NULL,
                                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                created_by VARCHAR(255),
                                updated_by VARCHAR(255),
                                is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
                                CONSTRAINT fk_leave_balance_employee
                                    FOREIGN KEY (employee_id) REFERENCES employees(id),
                                CONSTRAINT uk_leave_balance_employee_year
                                    UNIQUE (employee_id, year)
);

CREATE TABLE leave_requests (
                                id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                employee_id BIGINT NOT NULL,
                                leave_type VARCHAR(50) NOT NULL,
                                start_date DATE NOT NULL,
                                end_date DATE NOT NULL,
                                total_days DECIMAL(5,2) NOT NULL,
                                reason TEXT,
                                status VARCHAR(50) NOT NULL,
                                manager_id BIGINT,
                                hr_id BIGINT,
                                created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                created_by VARCHAR(255),
                                updated_by VARCHAR(255),
                                is_deleted BOOLEAN NOT NULL DEFAULT FALSE,

                                CONSTRAINT fk_leave_request_employee
                                    FOREIGN KEY (employee_id) REFERENCES employees(id),

                                CONSTRAINT fk_leave_request_manager
                                    FOREIGN KEY (manager_id) REFERENCES employees(id),

                                CONSTRAINT fk_leave_request_hr
                                    FOREIGN KEY (hr_id) REFERENCES employees(id)
);

CREATE TABLE leave_approval_history (
                                        id BIGINT AUTO_INCREMENT PRIMARY KEY,
                                        leave_request_id BIGINT NOT NULL,
                                        approver_id BIGINT NOT NULL,
                                        status VARCHAR(50) NOT NULL,
                                        comments TEXT,
                                        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                                        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                                        created_by VARCHAR(255),
                                        updated_by VARCHAR(255),
                                        is_deleted BOOLEAN NOT NULL DEFAULT FALSE,

                                        CONSTRAINT fk_leave_history_request
                                            FOREIGN KEY (leave_request_id) REFERENCES leave_requests(id),

                                        CONSTRAINT fk_leave_history_approver
                                            FOREIGN KEY (approver_id) REFERENCES employees(id)
);