'use client'

import { use, useEffect, useState } from 'react'
import { Navigation } from '@/components/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { getDocumentsByFolder, getDocumentDownloadUrl } from '@/lib/supabase/documents'
import { useRouter } from 'next/navigation'
import { FileIcon, ArrowLeft, Eye } from 'lucide-react'

export default function FolderPage({
  params,
}: {
  params: Promise<{ folderId: string }>;
}) {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewingUrl, setViewingUrl] = useState<string | null>(null);
  const router = useRouter();
  const { folderId } = use(params);

  useEffect(() => {
    const loadDocuments = async () => {
      try {
        setLoading(true);
        const docs = await getDocumentsByFolder(folderId);
        setDocuments(docs);
      } catch (err) {
        setError("Failed to load documents");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    loadDocuments();
  }, [folderId]);

  const handleViewDocument = (documentId: string) => {
    router.push(`/documents/${folderId}/${documentId}`);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-4xl mx-auto px-4 py-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="mb-8">
          <h1 className="text-3xl font-bold">Documents</h1>
          <p className="text-muted-foreground mt-2">
            View documents in this folder
          </p>
        </div>

        {error && (
          <Card className="mb-4 border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6 text-destructive">{error}</CardContent>
          </Card>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Loading documents...</p>
          </div>
        ) : documents.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No documents in this folder
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {documents.map((document) => (
              <Card
                key={document.id}
                className="hover:shadow-md transition-shadow"
              >
                <CardContent className="pt-6 flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1">
                    <FileIcon className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-medium text-sm">{document.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Uploaded{" "}
                        {new Date(document.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleViewDocument(document.id)}
                  >
                    <Eye className="w-4 h-4 mr-2" />
                    View
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
