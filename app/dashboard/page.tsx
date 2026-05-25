import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getCurrentUser, getUserProfile } from '@/lib/supabase/auth'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { FileText, Bell, Clock, ArrowRight, CheckCircle, FolderOpen } from 'lucide-react'

export default async function DashboardPage() {
  const user = await getCurrentUser()
  const profile = await getUserProfile()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold">Welcome back, {profile?.full_name || 'Staff'}</h1>
              <p className="text-muted-foreground mt-2">Stay informed and access your resources</p>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Your Role</p>
                  <p className="text-xl font-bold text-primary mt-2 capitalize">{profile?.role || 'Staff'}</p>
                </div>
                <CheckCircle className="w-10 h-10 text-primary/30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Email</p>
                  <p className="text-sm font-medium mt-2 truncate">{user?.email}</p>
                </div>
                <Bell className="w-10 h-10 text-accent/30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">Account Status</p>
                  <p className="text-lg font-bold text-secondary mt-2">Active</p>
                </div>
                <Clock className="w-10 h-10 text-secondary/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Documents Card */}
          <Link href="/documents">
            <Card className="h-full group cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FolderOpen className="w-5 h-5 text-primary" />
                    Documents
                  </CardTitle>
                  <ArrowRight className="w-5 h-5 text-primary/50 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Access your assigned documents and folders. Browse, view, and manage your resources securely.
                </p>
                <Button size="sm" variant="outline" className="w-full gap-2 bg-transparent">
                  <FileText className="w-4 h-4" />
                  View Documents
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Announcements Card */}
          <Link href="/announcements">
            <Card className="h-full group cursor-pointer hover:shadow-lg hover:border-primary/50 transition-all">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Bell className="w-5 h-5 text-accent" />
                    Announcements
                  </CardTitle>
                  <ArrowRight className="w-5 h-5 text-accent/50 group-hover:translate-x-1 transition-transform" />
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Stay updated with the latest company announcements, updates, and important information.
                </p>
                <Button size="sm" variant="outline" className="w-full gap-2 bg-transparent">
                  <Bell className="w-4 h-4" />
                  Read News
                </Button>
              </CardContent>
            </Card>
          </Link>

          {/* Quick Links Card */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Links</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/documents">
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm">
                  <FileText className="w-4 h-4" />
                  View All Documents
                </Button>
              </Link>
              <Link href="/announcements">
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm">
                  <Bell className="w-4 h-4" />
                  Latest Announcements
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="ghost" className="w-full justify-start gap-2 text-sm">
                  <Clock className="w-4 h-4" />
                  View Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Recent Activity Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Getting Started
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Browse Your Documents</p>
                  <p className="text-xs text-muted-foreground mt-1">Navigate to the Documents section to view folders and files assigned to your role.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-2 h-2 bg-accent rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Check Announcements</p>
                  <p className="text-xs text-muted-foreground mt-1">Keep up with the latest company updates and announcements in the Announcements section.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-2 h-2 bg-secondary rounded-full mt-2 flex-shrink-0" />
                <div>
                  <p className="font-medium text-sm">Secure Viewing</p>
                  <p className="text-xs text-muted-foreground mt-1">All documents are read-only, ensuring your organization's sensitive information stays protected.</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
