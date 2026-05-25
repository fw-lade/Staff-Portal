import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getFolders } from '@/lib/supabase/documents'
import Link from 'next/link'
import { Folder, FolderOpen, Archive } from 'lucide-react'

export default async function DocumentsPage() {
  const folders = await getFolders()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <FolderOpen className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Documents</h1>
              <p className="text-muted-foreground mt-1">Access your assigned folders and documents</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {folders.length} folder{folders.length !== 1 ? 's' : ''} available
          </p>
        </div>

        {folders.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Archive className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">No folders assigned to you yet</p>
              <p className="text-sm text-muted-foreground mt-2">Contact your administrator for access</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {folders.map((folder) => (
              <Link key={folder.id} href={`/documents/${folder.id}`}>
                <Card className="h-full group hover:shadow-lg hover:border-primary/50 transition-all border-l-4 border-l-primary/40 hover:border-l-primary cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors flex-shrink-0">
                          <Folder className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <CardTitle className="text-lg truncate">{folder.name}</CardTitle>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                      {folder.description || 'No description provided'}
                    </p>
                    <div className="flex items-center justify-between pt-4 border-t border-border/50">
                      <span className="text-xs font-medium text-muted-foreground">
                        {folder.document_count || 0} document{folder.document_count !== 1 ? 's' : ''}
                      </span>
                      <span className="text-xs text-primary font-medium group-hover:translate-x-1 transition-transform">
                        Open →
                      </span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
