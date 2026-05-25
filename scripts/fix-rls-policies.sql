-- Drop old RLS policies to fix infinite recursion
DROP POLICY IF EXISTS "folders_select_if_access" ON folders;
DROP POLICY IF EXISTS "folders_insert_if_admin" ON folders;
DROP POLICY IF EXISTS "folders_update_if_creator" ON folders;
DROP POLICY IF EXISTS "folders_delete_if_creator" ON folders;

DROP POLICY IF EXISTS "folder_access_select_own" ON folder_access;
DROP POLICY IF EXISTS "folder_access_manage_own_folder" ON folder_access;

DROP POLICY IF EXISTS "documents_select_if_folder_access" ON documents;
DROP POLICY IF EXISTS "documents_insert_if_folder_creator" ON documents;

DROP POLICY IF EXISTS "announcements_select_published" ON announcements;

DROP POLICY IF EXISTS "profiles_select_own" ON profiles;
DROP POLICY IF EXISTS "profiles_update_own" ON profiles;

-- Create new RLS Policies for folders
CREATE POLICY "folders_select_if_creator_or_has_access"
  ON folders FOR SELECT
  USING (
    auth.uid() = created_by OR
    auth.uid() IN (
      SELECT user_id FROM folder_access 
      WHERE folder_access.folder_id = folders.id
    ) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "folders_insert_if_admin"
  ON folders FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "folders_update_if_admin"
  ON folders FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "folders_delete_if_admin"
  ON folders FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Create new RLS Policies for folder_access
CREATE POLICY "folder_access_select_own_or_admin"
  ON folder_access FOR SELECT
  USING (
    auth.uid() = user_id OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "folder_access_manage_as_admin"
  ON folder_access FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "folder_access_delete_as_admin"
  ON folder_access FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Create new RLS Policies for documents
CREATE POLICY "documents_select_if_has_folder_access"
  ON documents FOR SELECT
  USING (
    auth.uid() IN (
      SELECT user_id FROM folder_access 
      WHERE folder_access.folder_id = documents.folder_id
    ) OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "documents_insert_if_admin"
  ON documents FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "documents_delete_if_admin"
  ON documents FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Create new RLS Policies for announcements
CREATE POLICY "announcements_select_all"
  ON announcements FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY "announcements_select_own_or_admin"
  ON announcements FOR SELECT
  USING (
    auth.uid() = created_by OR
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "announcements_insert_if_admin"
  ON announcements FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "announcements_update_if_admin"
  ON announcements FOR UPDATE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

CREATE POLICY "announcements_delete_if_admin"
  ON announcements FOR DELETE
  USING (
    EXISTS (SELECT 1 FROM profiles WHERE profiles.id = auth.uid() AND profiles.role = 'admin')
  );

-- Create new RLS Policies for profiles
CREATE POLICY "profiles_select_all"
  ON profiles FOR SELECT
  USING (TRUE);

CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY "profiles_delete_own"
  ON profiles FOR DELETE
  USING (auth.uid() = id);
