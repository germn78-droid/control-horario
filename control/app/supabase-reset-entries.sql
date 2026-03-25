-- =====================================================
-- RESET TIME ENTRIES (DANGEROUS: DELETES ALL RECORDS)
-- Run this in Supabase SQL Editor to clean up test data
-- =====================================================

-- Delete all breaks first (due to foreign key)
DELETE FROM breaks;

-- Delete all time entries
DELETE FROM time_entries;

-- Optional: If you want to delete ONLY your entries
-- DELETE FROM time_entries WHERE user_id = (SELECT id FROM auth.users WHERE email = 'tuemail@ejemplo.com');
