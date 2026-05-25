'use client'

import React from "react"

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { createAnnouncement } from '@/lib/supabase/admin'
import { AlertCircle, CheckCircle } from 'lucide-react'

export default function AnnouncementsAdminPage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const result = await createAnnouncement(title, content)

      if (!result.success) {
        setMessage({
          type: 'error',
          text: result.error || 'Failed to create announcement',
        })
        return
      }

      setMessage({
        type: 'success',
        text: 'Announcement created successfully!',
      })
      setTitle('')
      setContent('')
    } catch (error) {
      setMessage({
        type: 'error',
        text: (error as Error).message || 'An error occurred',
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Create Announcement</h1>

        {message && (
          <div
            className={`mb-6 p-4 rounded-lg flex items-start gap-3 ${
              message.type === 'success'
                ? 'bg-green-50 text-green-900'
                : 'bg-red-50 text-red-900'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            )}
            <p>{message.text}</p>
          </div>
        )}

        <Card className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium mb-2">
                Title
              </label>
              <Input
                id="title"
                type="text"
                placeholder="Announcement title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                disabled={loading}
              />
            </div>

            <div>
              <label htmlFor="content" className="block text-sm font-medium mb-2">
                Content
              </label>
              <Textarea
                id="content"
                placeholder="Announcement content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                required
                disabled={loading}
                rows={6}
              />
            </div>

            <Button
              type="submit"
              disabled={loading || !title || !content}
              className="w-full"
            >
              {loading ? 'Creating...' : 'Create Announcement'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  )
}
