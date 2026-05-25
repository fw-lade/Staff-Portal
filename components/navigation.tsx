'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { signOut } from '@/lib/supabase/auth'
import { FileText, Bell, LogOut } from 'lucide-react'

export function Navigation() {
  const pathname = usePathname()

  const isActive = (path: string) => pathname.startsWith(path)

  const handleSignOut = async () => {
    await signOut()
  }

  return (
    <nav className="border-b bg-background">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/dashboard" className="font-bold text-lg">
            Staff Portal
          </Link>
          <div className="flex items-center gap-4">
            <Link
              href="/documents"
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/documents')
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              }`}
            >
              <FileText className="w-4 h-4" />
              Documents
            </Link>
            <Link
              href="/announcements"
              className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/announcements')
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-accent'
              }`}
            >
              <Bell className="w-4 h-4" />
              Announcements
            </Link>
          </div>
        </div>
        <form action={handleSignOut}>
          <Button variant="outline" size="sm" type="submit">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </Button>
        </form>
      </div>
    </nav>
  )
}
