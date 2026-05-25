'use server'

import { createClient } from './server'
import { getCurrentUser } from './auth'

export async function getFolders() {
  const supabase = await createClient()
  const user = await getCurrentUser()

  if (!user) return []

  // Get folders assigned to this user
  const { data, error } = await supabase
    .from('folder_access')
    .select('folder_id')
    .eq('user_id', user.id)

  if (error) {
    console.error('Error fetching folder access:', error)
    return []
  }

  const folderIds = data.map((f) => f.folder_id)

  if (folderIds.length === 0) return []

  // Get folder details
  const { data: folders, error: foldersError } = await supabase
    .from('folders')
    .select('*')
    .in('id', folderIds)
    .order('name', { ascending: true })

  if (foldersError) {
    console.error('Error fetching folders:', foldersError)
    return []
  }

  // Get document counts for each folder
  if (folders && folders.length > 0) {
    const foldersWithCounts = await Promise.all(
      folders.map(async (folder) => {
        const { count, error: countError } = await supabase
          .from('documents')
          .select('*', { count: 'exact', head: true })
          .eq('folder_id', folder.id)

        return {
          ...folder,
          document_count: !countError && count ? count : 0,
        }
      })
    )
    return foldersWithCounts
  }

  return folders || []
}

export async function getDocumentsByFolder(folderId: string) {
  const supabase = await createClient()
  const user = await getCurrentUser()

  if (!user) return []

  // Verify user has access to this folder
  const { data: access, error: accessError } = await supabase
    .from('folder_access')
    .select('*')
    .eq('user_id', user.id)
    .eq('folder_id', folderId)
    .single()

  if (accessError || !access) {
    console.error('User does not have access to this folder')
    return []
  }

  // Get documents in the folder
  const { data: documents, error } = await supabase
    .from('documents')
    .select('*')
    .eq('folder_id', folderId)
    .order('created_at', { ascending: false })

  if (error) {
    console.error('Error fetching documents:', error)
    return []
  }

  return documents || []
}

export async function getDocumentDownloadUrl(documentId: string, folderId: string) {
  const supabase = await createClient()
  const user = await getCurrentUser()

  if (!user) return null

  // Verify user has access to this folder
  const { data: access, error: accessError } = await supabase
    .from('folder_access')
    .select('*')
    .eq('user_id', user.id)
    .eq('folder_id', folderId)
    .single()

  if (accessError || !access) {
    console.error('User does not have access to this folder')
    return null
  }

  // Get document info to verify it's in the correct folder
  const { data: document, error: docError } = await supabase
    .from('documents')
    .select('*')
    .eq('id', documentId)
    .eq('folder_id', folderId)
    .single()

  if (docError || !document) {
    console.error('Document not found')
    return null
  }

  // Generate signed URL for viewing (not downloading)
  const { data, error } = await supabase.storage
    .from('documents')
    .createSignedUrl(document.file_path, 3600) // 1 hour expiry

  if (error) {
    console.error('Error creating signed URL:', error)
    return null
  }

  return data.signedUrl
}
