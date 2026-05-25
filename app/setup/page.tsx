'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle } from 'lucide-react'
import { seedUsers } from '@/lib/supabase/admin'

export default function SetupPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSeedUsers = async () => {
    setLoading(true)
    setMessage(null)

    try {
      const result = await seedUsers()

      if (!result.success) {
        setMessage({
          type: 'error',
          text: `Error: ${result.error || 'Failed to seed users'}`,
        })
        return
      }

      setMessage({
        type: 'success',
        text: 'Users created successfully! You can now log in with the test credentials.',
      })
    } catch (error) {
      setMessage({
        type: 'error',
        text: `Error: ${(error as Error).message}`,
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <h1 className="text-2xl font-bold mb-2">Staff Portal Setup</h1>
        <p className="text-sm text-muted-foreground mb-6">Initialize test users for the staff portal</p>

        <div className="space-y-4 mb-6">
          <div className="bg-secondary/50 p-4 rounded-lg text-sm">
            <p className="font-semibold mb-2">Test Users to Create:</p>
            <ul className="space-y-1 text-xs">
              <li>📧 admin@example.com</li>
              <li>📧 staff@example.com</li>
              <li>📧 manager@example.com</li>
            </ul>
            <p className="text-xs text-muted-foreground mt-2">Password: SecurePassword123!</p>
          </div>
        </div>

        {message && (
          <Alert className={message.type === 'success' ? 'mb-4 border-green-200 bg-green-50' : 'mb-4 border-red-200 bg-red-50'}>
            <div className="flex gap-2">
              {message.type === 'success' ? (
                <CheckCircle className="h-4 w-4 text-green-600" />
              ) : (
                <AlertCircle className="h-4 w-4 text-red-600" />
              )}
              <AlertDescription className={message.type === 'success' ? 'text-green-800' : 'text-red-800'}>
                {message.text}
              </AlertDescription>
            </div>
          </Alert>
        )}

        <Button onClick={handleSeedUsers} disabled={loading} className="w-full">
          {loading ? 'Creating Users...' : 'Create Test Users'}
        </Button>

        <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg text-xs space-y-2">
          <p className="font-semibold text-blue-900">Note:</p>
          <p className="text-blue-800">
            Make sure you have set the <code className="bg-blue-100 px-1 rounded">SUPABASE_SERVICE_ROLE_KEY</code> environment variable in your Vercel project settings.
          </p>
          <p className="text-blue-800">
            After creating users, you can log in at <code className="bg-blue-100 px-1 rounded">/login</code>
          </p>
        </div>
      </Card>
    </div>
  )
}
