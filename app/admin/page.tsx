'use client'

import { useState, useEffect } from 'react'
import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { getAllUsers, getAllFolders, updateUserFolderAccess, createAnnouncement, getFolderAccess, updateFolder, deleteFolder, updateDocument, deleteDocument, deleteUser } from '@/lib/supabase/admin'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import Link from 'next/link'
import { FileText, Megaphone, Users, FolderOpen, TrendingUp, Plus, BarChart3, Calendar, Trash2 } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AdminAccessDenied } from '@/components/admin-guard'
import { getCurrentUser, getUserProfile } from '@/lib/supabase/auth'

const getUserFolderAccess = getFolderAccess; // Declare the variable here

export default function AdminPage() {
  const [users, setUsers] = useState<any[]>([])
  const [folders, setFolders] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<string | null>(null)
  const [userFolderAccess, setUserFolderAccess] = useState<string[]>([])
  const [announcementTitle, setAnnouncementTitle] = useState('')
  const [announcementContent, setAnnouncementContent] = useState('')
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loadingAuth, setLoadingAuth] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const profile = await getUserProfile()
        if (profile?.role === 'admin') {
          setIsAdmin(true)
        } else {
          setIsAdmin(false)
        }
      } catch (err) {
        setIsAdmin(false)
      } finally {
        setLoadingAuth(false)
      }
    }

    checkAuth()
  }, [])

  useEffect(() => {
    if (!loadingAuth && !isAdmin) return

    const loadData = async () => {
      try {
        setLoading(true)
        const [usersData, foldersData] = await Promise.all([
          getAllUsers(),
          getAllFolders(),
        ])
        
        setUsers(usersData)
        setFolders(foldersData)
      } catch (err) {
        setError('Failed to load data - please ensure you are logged in as an admin')
        console.error('Error loading admin data:', err)
      } finally {
        setLoading(false)
      }
    }

    if (isAdmin) {
      loadData()
    }
  }, [isAdmin, loadingAuth])

  useEffect(() => {
    if (selectedUser) {
      const loadUserFolderAccess = async () => {
        try {
          const access = await getFolderAccess(selectedUser)
          setUserFolderAccess(access)
        } catch (err) {
          console.error('Error loading user folder access:', err)
          setUserFolderAccess([])
        }
      }
      loadUserFolderAccess()
    }
  }, [selectedUser])

  const handleUpdateFolderAccess = async () => {
    if (!selectedUser) return

    try {
      setSubmitError(null)
      const result = await updateUserFolderAccess(selectedUser, userFolderAccess)
      
      if (result.error) {
        setSubmitError(result.error)
      } else {
        setSubmitError(null)
        alert('Folder access updated successfully')
      }
    } catch (err) {
      setSubmitError('Failed to update access')
      console.error(err)
    }
  }

  const handleDeleteUser = async () => {
    if (!selectedUser) return

    const selectedUserData = users.find((u) => u.id === selectedUser)
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${selectedUserData?.full_name || selectedUserData?.email}? This action cannot be undone.`
    )

    if (!confirmDelete) return

    try {
      setSubmitError(null)
      const result = await deleteUser(selectedUser)

      if (result.error) {
        setSubmitError(result.error)
      } else {
        setSubmitError(null)
        alert('User deleted successfully')
        // Remove deleted user from list
        setUsers(users.filter((u) => u.id !== selectedUser))
        setSelectedUser(null)
        setUserFolderAccess([])
      }
    } catch (err) {
      setSubmitError('Failed to delete user')
      console.error(err)
    }
  }

  const handleCreateAnnouncement = async () => {
    if (!announcementTitle.trim() || !announcementContent.trim()) {
      setSubmitError('Title and content are required')
      return
    }

    try {
      setSubmitError(null)
      const result = await createAnnouncement(announcementTitle, announcementContent)
      
      if (result.error) {
        setSubmitError(result.error)
      } else {
        setAnnouncementTitle('')
        setAnnouncementContent('')
        setSubmitError(null)
        alert('Announcement created successfully')
      }
    } catch (err) {
      setSubmitError('Failed to create announcement')
      console.error(err)
    }
  }

  const handleFolderToggle = (folderId: string) => {
    setUserFolderAccess((prev) =>
      prev.includes(folderId)
        ? prev.filter((id) => id !== folderId)
        : [...prev, folderId]
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="max-w-6xl mx-auto px-4 py-8">
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6 text-destructive">{error}</CardContent>
          </Card>
        </main>
      </div>
    )
  }

  if (!loadingAuth && !isAdmin) {
    return <AdminAccessDenied />
  }

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">Admin Dashboard</h1>
          <p className="text-muted-foreground mb-6">Manage users, permissions, and announcements</p>
          
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card className="border-l-4 border-l-primary">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Total Users</p>
                    <p className="text-3xl font-bold text-primary mt-2">{users.length}</p>
                  </div>
                  <Users className="w-10 h-10 text-primary/30" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-accent">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Total Folders</p>
                    <p className="text-3xl font-bold text-accent mt-2">{folders.length}</p>
                  </div>
                  <FolderOpen className="w-10 h-10 text-accent/30" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-secondary">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Admin Users</p>
                    <p className="text-3xl font-bold text-secondary mt-2">{users.filter(u => u.role === 'admin').length}</p>
                  </div>
                  <TrendingUp className="w-10 h-10 text-secondary/30" />
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-primary/60">
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground font-medium">Staff Members</p>
                    <p className="text-3xl font-bold mt-2">{users.filter(u => u.role === 'staff').length}</p>
                  </div>
                  <Plus className="w-10 h-10 text-primary/30" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <div className="mb-8 p-4 bg-accent/5 border border-accent/20 rounded-lg">
            <p className="text-sm font-semibold text-accent mb-4">Quick Actions</p>
            <div className="flex flex-wrap gap-3">
              <Link href="/admin/announcements">
                <Button size="sm" className="gap-2">
                  <Megaphone className="w-4 h-4" />
                  Create Announcement
                </Button>
              </Link>
              <Link href="/admin/documents">
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <FileText className="w-4 h-4" />
                  Manage Documents
                </Button>
              </Link>
              <Link href="/admin/add-user">
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <Users className="w-4 h-4" />
                  Add User
                </Button>
              </Link>
              <Link href="/admin/analytics">
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <BarChart3 className="w-4 h-4" />
                  View Analytics
                </Button>
              </Link>
              <Link href="/admin/login-logs">
                <Button size="sm" variant="outline" className="gap-2 bg-transparent">
                  <Calendar className="w-4 h-4" />
                  Login Logs
                </Button>
              </Link>
            </div>
          </div>
        </div>
        <Tabs defaultValue="users" className="w-full">
          <TabsList>
            <TabsTrigger value="users">User Management</TabsTrigger>
            <TabsTrigger value="announcements">Announcements</TabsTrigger>
          </TabsList>

          <TabsContent value="users" className="space-y-4">
            {submitError && (
              <Card className="border-destructive/50 bg-destructive/5">
                <CardContent className="pt-6 text-destructive text-sm">{submitError}</CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Users</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 max-h-96 overflow-y-auto">
                    {users.map((user) => (
                      <button
                        key={user.id}
                        onClick={() => setSelectedUser(user.id)}
                        className={`w-full text-left p-3 rounded-lg transition-colors text-sm ${
                          selectedUser === user.id
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-accent hover:bg-accent/80'
                        }`}
                      >
                        {user.full_name || user.email}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {selectedUser && (
                <Card className="lg:col-span-2">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">Folder Access</CardTitle>
                      <Button
                        size="sm"
                        variant="destructive"
                        className="gap-2"
                        onClick={handleDeleteUser}
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete User
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3 max-h-96 overflow-y-auto">
                      {folders.map((folder) => (
                        <label key={folder.id} className="flex items-center gap-3 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={userFolderAccess.includes(folder.id)}
                            onChange={() => handleFolderToggle(folder.id)}
                            className="rounded"
                          />
                          <span className="text-sm">{folder.name}</span>
                        </label>
                      ))}
                    </div>
                    <Button onClick={handleUpdateFolderAccess} className="w-full">
                      Save Changes
                    </Button>
                  </CardContent>
                </Card>
              )}
            </div>
          </TabsContent>

          <TabsContent value="announcements">
            {submitError && (
              <Card className="mb-4 border-destructive/50 bg-destructive/5">
                <CardContent className="pt-6 text-destructive text-sm">{submitError}</CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Create New Announcement</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Title</label>
                  <Input
                    placeholder="Announcement title"
                    value={announcementTitle}
                    onChange={(e) => setAnnouncementTitle(e.target.value)}
                  />
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Content</label>
                  <Textarea
                    placeholder="Announcement content"
                    value={announcementContent}
                    onChange={(e) => setAnnouncementContent(e.target.value)}
                    className="min-h-32"
                  />
                </div>
                <Button onClick={handleCreateAnnouncement} className="w-full">
                  Post Announcement
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  )
}
