import { Navigation } from '@/components/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FileText, Megaphone, Users, Lock, ArrowRight, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-accent/5">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 py-12">
        {/* Hero Section */}
        <div className="text-center py-16 md:py-24">
          <div className="inline-block mb-6 px-4 py-2 bg-accent/10 border border-accent/30 rounded-full">
            <p className="text-sm font-medium text-accent">Secure Internal Portal</p>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6">
            <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Staff Portal
            </span>
          </h1>
          
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-12">
            Access your documents, announcements, and team resources in one secure place. Manage information with confidence.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link href="/documents">
              <Button size="lg" className="gap-2 bg-primary hover:bg-primary/90">
                View Documents <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link href="/announcements">
              <Button size="lg" variant="outline">
                Latest Announcements
              </Button>
            </Link>
          </div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 py-12">
          <Card className="group hover:shadow-lg hover:border-primary/50 transition-all">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors mb-3">
                <FileText className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Document Management</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Access organized folders with documents assigned to you. View files securely without download capabilities.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg hover:border-primary/50 transition-all">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors mb-3">
                <Megaphone className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Announcements</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Stay informed with important company announcements, updates, and team communications delivered directly to you.
              </p>
            </CardContent>
          </Card>

          <Card className="group hover:shadow-lg hover:border-primary/50 transition-all">
            <CardHeader>
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors mb-3">
                <Lock className="w-6 h-6 text-primary" />
              </div>
              <CardTitle>Role-Based Access</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">
                Your access is carefully managed by administrators to ensure you see only what's relevant to your role.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* How It Works */}
        <div className="py-12 border-t border-border">
          <h2 className="text-3xl font-bold mb-10 text-center">How It Works</h2>
          <div className="grid md:grid-cols-4 gap-4 md:gap-2">
            {[
              { step: 1, title: 'Sign In', desc: 'Log in with your credentials' },
              { step: 2, title: 'Access Folders', desc: 'View assigned documents' },
              { step: 3, title: 'Read Content', desc: 'Preview files securely' },
              { step: 4, title: 'Stay Updated', desc: 'Check announcements' },
            ].map((item, idx) => (
              <div key={idx} className="relative">
                <div className="flex flex-col items-center text-center">
                  <div className="w-12 h-12 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold mb-3">
                    {item.step}
                  </div>
                  <h3 className="font-semibold mb-2">{item.title}</h3>
                  <p className="text-sm text-muted-foreground">{item.desc}</p>
                </div>
                {idx < 3 && (
                  <div className="hidden md:block absolute top-6 left-[60%] w-[calc(40%-24px)] h-0.5 bg-gradient-to-r from-primary/50 to-transparent" />
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Benefits */}
        <div className="py-12">
          <h2 className="text-3xl font-bold mb-10 text-center">Security & Benefits</h2>
          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {[
              'Secure document access without download capability',
              'Real-time announcements and updates',
              'Organized folder structure for easy navigation',
              'Admin-controlled permissions and access levels',
              'Read-only viewing to protect sensitive information',
              'Centralized hub for all staff resources',
            ].map((benefit, idx) => (
              <div key={idx} className="flex gap-3">
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                <p className="text-muted-foreground">{benefit}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  )
}
