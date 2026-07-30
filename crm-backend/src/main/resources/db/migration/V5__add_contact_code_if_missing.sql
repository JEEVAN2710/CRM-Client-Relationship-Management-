-- ====================================================
-- V5__add_contact_code_if_missing.sql
-- Migration to synchronize pre-existing contacts table columns with Contact entity schema
-- ====================================================

-- 1. Add contact_code if missing
SET @exist_contact_code := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'contact_code');
SET @sqlstmt_contact_code := IF(@exist_contact_code = 0, 'ALTER TABLE contacts ADD COLUMN contact_code VARCHAR(20) NULL UNIQUE AFTER id', 'SELECT 1');
PREPARE stmt_cc FROM @sqlstmt_contact_code;
EXECUTE stmt_cc;
DEALLOCATE PREPARE stmt_cc;

-- 2. Add is_primary if missing
SET @exist_is_primary := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'is_primary');
SET @sqlstmt_is_primary := IF(@exist_is_primary = 0, 'ALTER TABLE contacts ADD COLUMN is_primary BOOLEAN NOT NULL DEFAULT FALSE', 'SELECT 1');
PREPARE stmt_ip FROM @sqlstmt_is_primary;
EXECUTE stmt_ip;
DEALLOCATE PREPARE stmt_ip;

-- 3. Add mobile if missing
SET @exist_mobile := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'mobile');
SET @sqlstmt_mobile := IF(@exist_mobile = 0, 'ALTER TABLE contacts ADD COLUMN mobile VARCHAR(20)', 'SELECT 1');
PREPARE stmt_mob FROM @sqlstmt_mobile;
EXECUTE stmt_mob;
DEALLOCATE PREPARE stmt_mob;

-- 4. Add linkedin_url if missing
SET @exist_linkedin := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'linkedin_url');
SET @sqlstmt_linkedin := IF(@exist_linkedin = 0, 'ALTER TABLE contacts ADD COLUMN linkedin_url VARCHAR(255)', 'SELECT 1');
PREPARE stmt_link FROM @sqlstmt_linkedin;
EXECUTE stmt_link;
DEALLOCATE PREPARE stmt_link;

-- 5. Add birthday if missing
SET @exist_birthday := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'birthday');
SET @sqlstmt_birthday := IF(@exist_birthday = 0, 'ALTER TABLE contacts ADD COLUMN birthday DATE', 'SELECT 1');
PREPARE stmt_bday FROM @sqlstmt_birthday;
EXECUTE stmt_bday;
DEALLOCATE PREPARE stmt_bday;

-- 6. Add preferred_communication if missing
SET @exist_pref_comm := (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contacts' AND COLUMN_NAME = 'preferred_communication');
SET @sqlstmt_pref_comm := IF(@exist_pref_comm = 0, 'ALTER TABLE contacts ADD COLUMN preferred_communication VARCHAR(20) DEFAULT \'EMAIL\'', 'SELECT 1');
PREPARE stmt_pc FROM @sqlstmt_pref_comm;
EXECUTE stmt_pc;
DEALLOCATE PREPARE stmt_pc;
