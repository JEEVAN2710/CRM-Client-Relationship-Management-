CREATE SEQUENCE issue_code_seq START WITH 1 INCREMENT BY 1;

CREATE TABLE project_issues (
    id BIGSERIAL PRIMARY KEY,
    issue_code VARCHAR(50) UNIQUE NOT NULL,
    project_id BIGINT NOT NULL,
    sprint_id BIGINT,
    task_id BIGINT,
    milestone_id BIGINT,
    reporter_id BIGINT,
    assignee_id BIGINT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    issue_type VARCHAR(50),
    priority VARCHAR(50),
    severity VARCHAR(50),
    status VARCHAR(50),
    environment VARCHAR(255),
    browser VARCHAR(100),
    operating_system VARCHAR(100),
    steps_to_reproduce TEXT,
    expected_result TEXT,
    actual_result TEXT,
    affected_version VARCHAR(100),
    fixed_version VARCHAR(100),
    story_points INT,
    due_date DATE,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_by BIGINT,
    updated_by BIGINT,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE project_issue_comments (
    id BIGSERIAL PRIMARY KEY,
    issue_id BIGINT NOT NULL REFERENCES project_issues(id),
    user_id BIGINT NOT NULL,
    comment_text TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);

CREATE TABLE project_issue_attachments (
    id BIGSERIAL PRIMARY KEY,
    issue_id BIGINT NOT NULL REFERENCES project_issues(id),
    uploader_id BIGINT NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_url VARCHAR(1024) NOT NULL,
    file_size BIGINT,
    file_type VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN DEFAULT FALSE
);
