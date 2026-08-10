CREATE TABLE project_tasks (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_code VARCHAR(50) UNIQUE,
    project_id BIGINT NOT NULL,
    milestone_id BIGINT,
    parent_task_id BIGINT,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    assigned_to BIGINT,
    assigned_by BIGINT,
    priority VARCHAR(50),
    status VARCHAR(50),
    task_type VARCHAR(50),
    story_points INT,
    estimated_hours DECIMAL(10,2),
    actual_hours DECIMAL(10,2),
    start_date DATE,
    due_date DATE,
    completed_date TIMESTAMP,
    completion_percentage INT DEFAULT 0,
    sequence_number INT,
    tenant_id BIGINT,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    created_by BIGINT,
    updated_by BIGINT,
    is_deleted BOOLEAN DEFAULT FALSE,
    version BIGINT DEFAULT 0,
    CONSTRAINT fk_pt_project FOREIGN KEY (project_id) REFERENCES projects(id),
    CONSTRAINT fk_pt_parent FOREIGN KEY (parent_task_id) REFERENCES project_tasks(id)
);

CREATE TABLE project_task_dependencies (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    depends_on_task_id BIGINT NOT NULL,
    dependency_type VARCHAR(50),
    created_at TIMESTAMP,
    CONSTRAINT fk_ptd_task FOREIGN KEY (task_id) REFERENCES project_tasks(id),
    CONSTRAINT fk_ptd_depends FOREIGN KEY (depends_on_task_id) REFERENCES project_tasks(id)
);

CREATE TABLE project_task_comments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    content VARCHAR(2000) NOT NULL,
    created_at TIMESTAMP,
    updated_at TIMESTAMP,
    CONSTRAINT fk_ptc_task FOREIGN KEY (task_id) REFERENCES project_tasks(id)
);

CREATE TABLE project_task_checklists (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    title VARCHAR(255) NOT NULL,
    is_completed BOOLEAN DEFAULT FALSE,
    sequence_number INT,
    CONSTRAINT fk_ptch_task FOREIGN KEY (task_id) REFERENCES project_tasks(id)
);

CREATE TABLE project_task_time_logs (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    task_id BIGINT NOT NULL,
    user_id BIGINT NOT NULL,
    start_time TIMESTAMP,
    end_time TIMESTAMP,
    manual_hours DECIMAL(10,2),
    description VARCHAR(1000),
    created_at TIMESTAMP,
    CONSTRAINT fk_pttl_task FOREIGN KEY (task_id) REFERENCES project_tasks(id)
);
