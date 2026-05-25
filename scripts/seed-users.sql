-- This script creates test users in Supabase Auth
-- Users created via this will have their email verified automatically

-- Note: Supabase Auth users are created through the Auth API, not direct SQL
-- This file documents the user creation process

-- To create users in Supabase, use one of these methods:

-- METHOD 1: Use Supabase Dashboard
-- 1. Go to Authentication > Users in your Supabase dashboard
-- 2. Click "Create New User"
-- 3. Enter email and password
-- 4. Check "Auto confirm user" checkbox to verify email automatically
-- 5. Click Create User

-- METHOD 2: Use Supabase Admin API via a route handler
-- See /app/api/auth/seed-users/route.ts for the implementation

-- Example test users to create:
-- Email: admin@example.com, Password: SecurePassword123!
-- Email: staff@example.com, Password: SecurePassword123!
-- Email: manager@example.com, Password: SecurePassword123!
