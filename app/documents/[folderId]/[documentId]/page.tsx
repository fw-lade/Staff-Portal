"use client";

import { useEffect, useState } from "react";
import { Navigation } from "@/components/navigation";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function DocumentViewerPage() {
  const params = useParams();
  const folderId = params.folderId as string;
  const documentId = params.documentId as string;

  const [documentUrl, setDocumentUrl] = useState<string | null>(null);
  const [documentName, setDocumentName] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // ── Add this guard ────────────────────────────────
  if (!folderId || !documentId) {
    console.error("Missing params:", {
      folderId,
      documentId,
      rawParams: params,
    });
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-destructive">
          Invalid URL – missing folder or document ID
        </p>
      </div>
    );
  }

  useEffect(() => {
    const loadDocument = async () => {
      try {
        setLoading(true);
        console.log("Loading document:", documentId);

        const response = await fetch(
          `/api/documents/${documentId}?folderId=${folderId}`,
        );

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.log("Error data:", errorData);
          setError("Failed to load document");
          return;
        }

        const data = await response.json();
        console.log("Document data:", data);
        setDocumentUrl(data.file_url);
        setDocumentName(data.name || "Document");
      } catch (err) {
        console.error("Error loading document:", err);
        setError(
          "Failed to load document. The file may not be properly uploaded.",
        );
      } finally {
        setLoading(false);
      }
    };

    loadDocument();
  }, [documentId, folderId]);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => router.back()}
          className="mb-4"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="mb-6">
          <h1 className="text-3xl font-bold truncate">{documentName}</h1>
          <p className="text-muted-foreground mt-2">
            View only - downloading is disabled
          </p>
        </div>

        {error && (
          <Card className="mb-4 border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6 flex items-center gap-2 text-destructive">
              <AlertCircle className="w-4 h-4" />
              {error}
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="text-center py-20">
            <p className="text-muted-foreground">Loading document...</p>
          </div>
        ) : error ? (
          <Card className="border-destructive/50 bg-destructive/5">
            <CardContent className="pt-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-medium text-destructive">
                    Unable to Display Document
                  </p>
                  <p className="text-sm text-destructive/80 mt-1">{error}</p>
                  <p className="text-xs text-muted-foreground mt-3">
                    This document format is not supported for inline preview.
                    Please contact your administrator.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ) : documentUrl ? (
          <Card className="overflow-hidden">
            <div className="bg-muted p-4 border-b">
              <p className="text-sm text-muted-foreground">
                Document Preview - Downloading is disabled for this file
              </p>
            </div>
            <CardContent className="p-0">
              <div className="w-full bg-muted" style={{ minHeight: "600px" }}>
                {documentUrl.toLowerCase().endsWith(".pdf") ? (
                  // For PDFs, use iframe without download controls
                  <iframe
                    src={`${documentUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                    className="w-full h-screen border-none"
                    title={documentName}
                    style={{
                      minHeight: "600px",
                    }}
                  />
                ) : documentUrl.includes("docs.google.com") ||
                  documentUrl.includes("drive.google.com") ? (
                  // For Google Docs/Drive, convert to preview URL
                  <iframe
                    src={
                      documentUrl.includes("/view")
                        ? documentUrl.replace("/view", "/preview")
                        : documentUrl.includes("drive.google.com")
                          ? `https://drive.google.com/file/d/${new URL(documentUrl).pathname.split("/")[3]}/preview`
                          : documentUrl
                    }
                    className="w-full h-screen border-none"
                    title={documentName}
                    style={{
                      minHeight: "600px",
                    }}
                    allow="fullscreen"
                  />
                ) : (
                  // For other file types, display as image or link
                  <div className="p-8 flex flex-col items-center justify-center gap-4">
                    {documentUrl.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                      <img
                        src={documentUrl || "/placeholder.svg"}
                        alt={documentName}
                        className="max-w-full max-h-96 object-contain"
                        onContextMenu={(e) => e.preventDefault()}
                        style={{
                          userSelect: "none",
                          pointerEvents: "none" as const,
                        }}
                      />
                    ) : (
                      <>
                        <p className="text-muted-foreground">
                          This document format is not supported for inline
                          preview
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Document: {documentName}
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ) : null}
      </main>
    </div>
  );
}
