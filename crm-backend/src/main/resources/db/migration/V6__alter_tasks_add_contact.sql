-- ====================================================
-- V6__alter_tasks_add_contact.sql
-- Add contact_id reference to tasks table
-- ====================================================

ALTER TABLE tasks ADD COLUMN contact_id BIGINT;
ALTER TABLE tasks ADD CONSTRAINT fk_task_contact FOREIGN KEY (contact_id) REFERENCES contacts(id) ON DELETE SET NULL;
CREATE INDEX idx_task_contact ON tasks(contact_id);
