-- =====================================================
-- FIX INFINITE RECURSION
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. Create a secure function to check admin role
-- This function runs with "SECURITY DEFINER" privileges, 
-- bypassing RLS to avoid the infinite loop.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM profiles
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Update Profile Policy
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;

CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id OR is_admin());

-- 3. Update Time Entries Policy
DROP POLICY IF EXISTS "Users can only access their own entries" ON time_entries;

CREATE POLICY "Users can only access their own entries" 
  ON time_entries FOR ALL 
  USING (auth.uid() = user_id OR is_admin());

-- 4. Update Breaks Policy
DROP POLICY IF EXISTS "Users can access breaks of own entries" ON breaks;

CREATE POLICY "Users can access breaks of own entries" 
  ON breaks FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM time_entries 
      WHERE time_entries.id = breaks.time_entry_id 
      AND (time_entries.user_id = auth.uid() OR is_admin())
    )
  );
