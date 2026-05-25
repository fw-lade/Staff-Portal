import { Navigation } from '@/components/navigation'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export function AdminAccessDenied() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="max-w-2xl mx-auto px-4 py-12">
        <Card className="border-l-4 border-l-red-500">
          <CardContent className="pt-12 pb-12">
            <div className="text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-8 h-8 text-red-500" />
                </div>
              </div>
              
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2">Access Denied</h1>
                <p className="text-muted-foreground text-lg">
                  You don't have permission to view this page.
                </p>
              </div>

              <p className="text-sm text-muted-foreground max-w-md mx-auto">
                Only administrators can access this section. If you believe this is an error, please contact your system administrator.
              </p>

              <Link href="/dashboard">
                <Button className="gap-2">
                  <ArrowLeft className="w-4 h-4" />
                  Back to Dashboard
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  )
}
