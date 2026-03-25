-- =====================================================
-- SUPER ADMIN UPDATE
-- Run this in Supabase SQL Editor to enable Admin features
-- =====================================================

-- 1. Add roles to profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin'));

-- 2. Create Policy: Admins can view ALL profiles
-- First, drop conflicting policies
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;

-- Recreate policy: Users see own, Admins see all
CREATE POLICY "Users can view own profile" 
  ON profiles FOR SELECT 
  USING (auth.uid() = id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- 3. Create Policy: Admins can view ALL time entries
DROP POLICY IF EXISTS "Users can only access their own entries" ON time_entries;

CREATE POLICY "Users can only access their own entries" 
  ON time_entries FOR ALL 
  USING (auth.uid() = user_id OR EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));

-- 4. Create Policy: Admins can view ALL breaks
DROP POLICY IF EXISTS "Users can access breaks of own entries" ON breaks;

CREATE POLICY "Users can access breaks of own entries" 
  ON breaks FOR ALL 
  USING (
    EXISTS (
      SELECT 1 FROM time_entries 
      WHERE time_entries.id = breaks.time_entry_id 
      AND (time_entries.user_id = auth.uid() OR EXISTS (
        SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
      ))
    )
  );

-- =====================================================
-- IMPORTANT: SET YOUR USER AS ADMIN
-- Replace 'tu-email@ejemplo.com' with your real email
-- =====================================================
-- UPDATE profiles SET role = 'admin' WHERE id = (SELECT id FROM auth.users WHERE email = 'tu-email@ejemplo.com');
