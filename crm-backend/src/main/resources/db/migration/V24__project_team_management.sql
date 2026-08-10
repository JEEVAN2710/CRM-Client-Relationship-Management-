-- =========================================================
-- V24: Project Team Management
-- =========================================================

CREATE TABLE project_team_members (
    id                    BIGINT          AUTO_INCREMENT PRIMARY KEY,
    project_id            BIGINT          NOT NULL,
    employee_id           BIGINT          NOT NULL,
    project_role          VARCHAR(50)     NOT NULL,
    allocation_percentage INT             NOT NULL DEFAULT 100,
    joined_date           DATE            NOT NULL,
    left_date             DATE,
    is_active             BOOLEAN         NOT NULL DEFAULT TRUE,
    created_at            DATETIME(6)     NOT NULL,
    updated_at            DATETIME(6),
    created_by            VARCHAR(255),
    updated_by            VARCHAR(255),
    is_deleted            BOOLEAN         NOT NULL DEFAULT FALSE,

    CONSTRAINT fk_team_project  FOREIGN KEY (project_id)  REFERENCES projects(id)   ON DELETE CASCADE,
    CONSTRAINT fk_team_employee FOREIGN KEY (employee_id) REFERENCES employees(id)  ON DELETE CASCADE,
    CONSTRAINT uq_team_project_employee UNIQUE (project_id, employee_id),

    INDEX idx_team_project  (project_id),
    INDEX idx_team_employee (employee_id),
    INDEX idx_team_active   (is_active),
    INDEX idx_team_role     (project_role)
);
