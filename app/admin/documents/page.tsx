"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Navigation } from "@/components/navigation";
import {
  createFolder,
  getAllFolders,
  uploadDocument,
  updateFolder,
  deleteFolder,
  updateDocument,
  deleteDocument,
} from "@/lib/supabase/admin";
import { getDocumentsByFolder } from "@/lib/supabase/documents";
import { AlertCircle, CheckCircle, Plus, Edit2, Trash2, X } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function DocumentsAdminPage() {
  const [folders, setFolders] = useState<any[]>([]);
  const [selectedFolderId, setSelectedFolderId] = useState("");
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderDesc, setNewFolderDesc] = useState("");
  const [fileName, setFileName] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editFolderName, setEditFolderName] = useState("");
  const [editFolderDesc, setEditFolderDesc] = useState("");
  const [editingDocumentId, setEditingDocumentId] = useState<string | null>(
    null,
  );
  const [editDocumentTitle, setEditDocumentTitle] = useState("");
  const [folderDocuments, setFolderDocuments] = useState<any[]>([]);
  const [loadingDocs, setLoadingDocs] = useState(false);

  useEffect(() => {
    loadFolders();
  }, []);

  useEffect(() => {
    if (selectedFolderId) {
      loadFolderDocuments(selectedFolderId);
    }
  }, [selectedFolderId]);

  const loadFolderDocuments = async (folderId: string) => {
    setLoadingDocs(true);
    try {
      const docs = await getDocumentsByFolder(folderId);
      setFolderDocuments(docs);
    } catch (error) {
      console.error(" Error loading documents:", error);
      setFolderDocuments([]);
    } finally {
      setLoadingDocs(false);
    }
  };

  const loadFolders = async () => {
    try {
      const foldersData = await getAllFolders();
      setFolders(foldersData);
      if (foldersData.length > 0 && !selectedFolderId) {
        setSelectedFolderId(foldersData[0].id);
      }
    } catch (error) {
      console.error(" Error loading folders:", error);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const result = await createFolder(newFolderName, newFolderDesc);

      if (!result.success) {
        setMessage({
          type: "error",
          text: result.error || "Failed to create folder",
        });
        return;
      }

      setMessage({ type: "success", text: "Folder created successfully!" });
      setNewFolderName("");
      setNewFolderDesc("");
      await loadFolders();
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateFolder = async (folderId: string) => {
    if (!editFolderName.trim()) {
      setMessage({ type: "error", text: "Folder name is required" });
      return;
    }

    setLoading(true);
    try {
      const result = await updateFolder(
        folderId,
        editFolderName,
        editFolderDesc,
      );

      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setMessage({ type: "success", text: "Folder updated successfully!" });
      setEditingFolderId(null);
      await loadFolders();
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteFolder = async (folderId: string) => {
    if (!window.confirm("Are you sure you want to delete this folder?")) return;

    setLoading(true);
    try {
      const result = await deleteFolder(folderId);

      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setMessage({ type: "success", text: "Folder deleted successfully!" });
      await loadFolders();
      if (selectedFolderId === folderId) {
        setSelectedFolderId("");
      }
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFolderId) {
      setMessage({ type: "error", text: "Please select a folder" });
      return;
    }

    setLoading(true);
    setMessage(null);

    try {
      const result = await uploadDocument(
        selectedFolderId,
        fileName,
        fileUrl,
        0,
      );

      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setMessage({ type: "success", text: "Document uploaded successfully!" });
      setFileName("");
      setFileUrl("");
      if (selectedFolderId) {
        await loadFolderDocuments(selectedFolderId);
      }
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateDocument = async (documentId: string) => {
    if (!editDocumentTitle.trim()) {
      setMessage({ type: "error", text: "Document title is required" });
      return;
    }

    setLoading(true);
    try {
      const result = await updateDocument(documentId, editDocumentTitle);

      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setMessage({ type: "success", text: "Document updated successfully!" });
      setEditingDocumentId(null);
      if (selectedFolderId) {
        await loadFolderDocuments(selectedFolderId);
      }
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteDocument = async (documentId: string) => {
    if (!window.confirm("Are you sure you want to delete this document?"))
      return;

    setLoading(true);
    try {
      const result = await deleteDocument(documentId);

      if (!result.success) {
        setMessage({ type: "error", text: result.error });
        return;
      }

      setMessage({ type: "success", text: "Document deleted successfully!" });
      if (selectedFolderId) {
        await loadFolderDocuments(selectedFolderId);
      }
    } catch (error) {
      setMessage({ type: "error", text: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const selectedFolder = folders.find((f) => f.id === selectedFolderId);

  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <main className="container mx-auto py-8 px-4">
        <h1 className="text-3xl font-bold mb-8">Manage Documents & Folders</h1>

        {message && (
          <Alert
            className={`mb-6 ${message.type === "success" ? "border-primary/30 bg-primary/5" : "border-destructive/30 bg-destructive/5"}`}
          >
            <div className="flex gap-2">
              {message.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
              )}
              <AlertDescription>{message.text}</AlertDescription>
            </div>
          </Alert>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left: Folders Management */}
          <div className="lg:col-span-1 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Create New Folder</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreateFolder} className="space-y-4">
                  <Input
                    placeholder="Folder name"
                    value={newFolderName}
                    onChange={(e) => setNewFolderName(e.target.value)}
                    disabled={loading}
                  />
                  <Textarea
                    placeholder="Description (optional)"
                    value={newFolderDesc}
                    onChange={(e) => setNewFolderDesc(e.target.value)}
                    disabled={loading}
                    className="min-h-20"
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Create Folder
                  </Button>
                </form>
              </CardContent>
            </Card>

            {/* Folders List */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">
                  All Folders ({folders.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 max-h-96 overflow-y-auto">
                {folders.map((folder) => (
                  <div
                    key={folder.id}
                    className="flex items-center justify-between p-3 hover:bg-accent/5 rounded-lg border border-border/50 transition-colors"
                  >
                    <button
                      onClick={() => setSelectedFolderId(folder.id)}
                      className={`flex-1 text-left font-medium text-sm ${
                        selectedFolderId === folder.id
                          ? "text-primary"
                          : "text-foreground hover:text-primary"
                      }`}
                    >
                      {folder.name}
                    </button>
                    {editingFolderId === folder.id ? (
                      <button
                        onClick={() => setEditingFolderId(null)}
                        className="p-1 hover:bg-accent/10 rounded"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingFolderId(folder.id);
                          setEditFolderName(folder.name);
                          setEditFolderDesc(folder.description || "");
                        }}
                        className="p-1 hover:bg-accent/10 rounded"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Right: Folder Content Management */}
          <div className="lg:col-span-2 space-y-6">
            {editingFolderId && (
              <Card className="border-primary/50 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-lg">Edit Folder</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Input
                    placeholder="Folder name"
                    value={editFolderName}
                    onChange={(e) => setEditFolderName(e.target.value)}
                    disabled={loading}
                  />
                  <Textarea
                    placeholder="Description"
                    value={editFolderDesc}
                    onChange={(e) => setEditFolderDesc(e.target.value)}
                    disabled={loading}
                    className="min-h-20"
                  />
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleUpdateFolder(editingFolderId)}
                      disabled={loading}
                      className="flex-1"
                    >
                      Save Changes
                    </Button>
                    <Button
                      onClick={() => handleDeleteFolder(editingFolderId)}
                      disabled={loading}
                      variant="destructive"
                      className="flex-1"
                    >
                      Delete Folder
                    </Button>
                    <Button
                      onClick={() => setEditingFolderId(null)}
                      variant="outline"
                    >
                      Cancel
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedFolder && !editingFolderId && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">
                      Upload Document to "{selectedFolder.name}"
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleUploadDocument} className="space-y-4">
                      <Input
                        placeholder="Document name"
                        value={fileName}
                        onChange={(e) => setFileName(e.target.value)}
                        disabled={loading}
                      />
                      <Input
                        placeholder="Document link or URL"
                        value={fileUrl}
                        onChange={(e) => setFileUrl(e.target.value)}
                        disabled={loading}
                      />
                      <Button
                        type="submit"
                        disabled={loading}
                        className="w-full gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        Upload Document
                      </Button>
                    </form>
                  </CardContent>
                </Card>

                {folderDocuments && folderDocuments.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Documents in this folder
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      {folderDocuments.map((doc: any) => (
                        <div
                          key={doc.id}
                          className="p-4 border border-border/50 rounded-lg hover:bg-accent/5 transition-colors"
                        >
                          {editingDocumentId === doc.id ? (
                            <div className="space-y-3">
                              <Input
                                value={editDocumentTitle}
                                onChange={(e) =>
                                  setEditDocumentTitle(e.target.value)
                                }
                                disabled={loading}
                              />
                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  onClick={() => handleUpdateDocument(doc.id)}
                                  disabled={loading}
                                  className="flex-1"
                                >
                                  Save
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => setEditingDocumentId(null)}
                                  variant="outline"
                                  className="flex-1"
                                >
                                  Cancel
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start justify-between">
                              <div>
                                <p className="font-medium text-sm">
                                  {doc.title}
                                </p>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {new Date(
                                    doc.created_at,
                                  ).toLocaleDateString()}
                                </p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  onClick={() => {
                                    setEditingDocumentId(doc.id);
                                    setEditDocumentTitle(doc.title);
                                  }}
                                  className="p-1 hover:bg-primary/10 rounded"
                                >
                                  <Edit2 className="w-4 h-4 text-primary" />
                                </button>
                                <button
                                  onClick={() => handleDeleteDocument(doc.id)}
                                  className="p-1 hover:bg-destructive/10 rounded"
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </>
            )}

            {!selectedFolder && (
              <Card>
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    Select a folder to manage its documents
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
