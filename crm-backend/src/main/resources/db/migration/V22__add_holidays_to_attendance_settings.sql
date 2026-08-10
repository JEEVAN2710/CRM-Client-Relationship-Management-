-- Add holidays and working_saturdays to attendance_settings
ALTER TABLE attendance_settings ADD COLUMN holidays JSON DEFAULT ('[]');
ALTER TABLE attendance_settings ADD COLUMN working_saturdays JSON DEFAULT ('[]');
