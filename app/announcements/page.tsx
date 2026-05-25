import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getAnnouncements } from '@/lib/supabase/announcements'
import { formatDistanceToNow } from 'date-fns'
import { Bell, Megaphone } from 'lucide-react'

export default async function AnnouncementsPage() {
  const announcements = await getAnnouncements()

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
              <Megaphone className="w-6 h-6 text-accent" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">Announcements</h1>
              <p className="text-muted-foreground mt-1">Stay updated with company news and updates</p>
            </div>
          </div>
        </div>

        {announcements.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <Bell className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground font-medium">No announcements yet</p>
              <p className="text-sm text-muted-foreground mt-2">Check back soon for important updates</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {announcements.map((announcement, index) => (
              <Card
                key={announcement.id}
                className="group hover:shadow-lg hover:border-primary/50 transition-all border-l-4 border-l-primary/40 hover:border-l-primary"
              >
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 bg-accent/10 rounded-lg flex items-center justify-center flex-shrink-0 group-hover:bg-accent/20 transition-colors">
                          <Bell className="w-4 h-4 text-accent" />
                        </div>
                        <CardTitle className="text-xl">{announcement.title}</CardTitle>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span className="inline-block px-2 py-1 bg-primary/10 text-primary rounded text-xs font-medium">
                          Announcement #{index + 1}
                        </span>
                        <time>
                          {formatDistanceToNow(new Date(announcement.created_at), {
                            addSuffix: true,
                          })}
                        </time>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground whitespace-pre-wrap leading-relaxed">{announcement.content}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
