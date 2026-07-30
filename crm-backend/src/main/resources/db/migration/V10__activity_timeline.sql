CREATE TABLE activities (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    activity_code VARCHAR(50) NOT NULL UNIQUE,
    entity_type VARCHAR(50) NOT NULL,
    entity_id BIGINT NOT NULL,
    entity_name VARCHAR(255),
    activity_type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    performed_by_user_id BIGINT,
    performed_by_user_name VARCHAR(255),
    severity VARCHAR(20) NOT NULL,
    icon VARCHAR(50),
    metadata JSON,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP,
    created_by VARCHAR(255),
    updated_by VARCHAR(255),
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE INDEX idx_activities_entity ON activities(entity_type, entity_id);
CREATE INDEX idx_activities_user ON activities(performed_by_user_id);
CREATE INDEX idx_activities_created_at ON activities(created_at DESC);
