-- =====================================================
-- CORRECTION & APPROVAL SYSTEM
-- Run this in Supabase SQL Editor
-- =====================================================

-- 1. Create correction_requests table
CREATE TABLE IF NOT EXISTS correction_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  time_entry_id UUID NOT NULL REFERENCES time_entries(id) ON DELETE CASCADE,
  requested_check_in TIMESTAMPTZ,
  requested_check_out TIMESTAMPTZ,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Enable RLS
ALTER TABLE correction_requests ENABLE ROW LEVEL SECURITY;

-- 3. RLS Policies
-- Users can see their own requests
CREATE POLICY "Users can view own requests" 
  ON correction_requests FOR SELECT 
  USING (auth.uid() = user_id);

-- Users can create their own requests
CREATE POLICY "Users can insert own requests" 
  ON correction_requests FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Admins can see and update everything
CREATE POLICY "Admins can manage all requests" 
  ON correction_requests FOR ALL 
  USING (is_admin());

-- 4. Index for performance
CREATE INDEX IF NOT EXISTS idx_correction_requests_user_id ON correction_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_correction_requests_status ON correction_requests(status);
