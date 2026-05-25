-- Create login_logs table for tracking user logins
CREATE TABLE IF NOT EXISTS login_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  login_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX IF NOT EXISTS idx_login_logs_user_id ON login_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_login_logs_login_at ON login_logs(login_at);

-- Enable RLS
ALTER TABLE login_logs ENABLE ROW LEVEL SECURITY;

-- RLS Policies for login_logs
CREATE POLICY "login_logs_insert_own"
  ON login_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "login_logs_admins_can_view"
  ON login_logs FOR SELECT
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Create view for weekly login summary
CREATE OR REPLACE VIEW weekly_login_summary AS
SELECT
  DATE_TRUNC('week', login_at) as week,
  user_id,
  p.full_name,
  p.email,
  p.department,
  COUNT(*) as login_count,
  MIN(login_at) as first_login,
  MAX(login_at) as last_login
FROM login_logs
LEFT JOIN profiles p ON p.id = login_logs.user_id
GROUP BY DATE_TRUNC('week', login_at), user_id, p.full_name, p.email, p.department
ORDER BY week DESC, login_count DESC;
