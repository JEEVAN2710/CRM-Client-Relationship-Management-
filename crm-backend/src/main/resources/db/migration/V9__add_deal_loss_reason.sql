-- V9__add_deal_loss_reason.sql
-- Add loss_reason to deals table for CLOSED_LOST tracking

ALTER TABLE deals
ADD COLUMN loss_reason VARCHAR(255);
