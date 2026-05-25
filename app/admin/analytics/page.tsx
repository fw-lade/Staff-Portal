"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllUsers, getAllFolders } from "@/lib/supabase/admin";
import {
  TrendingUp,
  Users,
  FolderOpen,
  FileText,
  Calendar,
  Eye,
} from "lucide-react";

export default function AnalyticsPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [folders, setFolders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [usersData, foldersData] = await Promise.all([
        getAllUsers(),
        getAllFolders(),
      ]);
      setUsers(usersData);
      setFolders(foldersData);
    } catch (error) {
      console.error(" Error loading analytics:", error);
    } finally {
      setLoading(false);
    }
  };

  const totalDocuments = folders.reduce(
    (sum, f) => sum + (f.documents?.length || 0),
    0,
  );
  const adminCount = users.filter((u) => u.role === "admin").length;
  const staffCount = users.filter((u) => u.role === "staff").length;
  const managerCount = users.filter((u) => u.role === "manager").length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto py-8 px-4">
          <p className="text-muted-foreground">Loading analytics...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-muted-foreground">
            Portal usage and engagement metrics
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total Users
                  </p>
                  <p className="text-3xl font-bold text-primary mt-2">
                    {users.length}
                  </p>
                </div>
                <Users className="w-12 h-12 text-primary/30" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total Folders
                  </p>
                  <p className="text-3xl font-bold text-accent mt-2">
                    {folders.length}
                  </p>
                </div>
                <FolderOpen className="w-12 h-12 text-accent/30" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total Documents
                  </p>
                  <p className="text-3xl font-bold text-secondary mt-2">
                    {totalDocuments}
                  </p>
                </div>
                <FileText className="w-12 h-12 text-secondary/30" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Avg Docs/Folder
                  </p>
                  <p className="text-3xl font-bold mt-2">
                    {folders.length > 0
                      ? (totalDocuments / folders.length).toFixed(1)
                      : 0}
                  </p>
                </div>
                <TrendingUp className="w-12 h-12 text-primary/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Breakdown */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Role Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Admins</span>
                    <span className="text-sm font-bold text-primary">
                      {adminCount}
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full"
                      style={{
                        width: `${users.length > 0 ? (adminCount / users.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Managers</span>
                    <span className="text-sm font-bold text-accent">
                      {managerCount}
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2">
                    <div
                      className="bg-accent h-2 rounded-full"
                      style={{
                        width: `${users.length > 0 ? (managerCount / users.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Staff</span>
                    <span className="text-sm font-bold text-secondary">
                      {staffCount}
                    </span>
                  </div>
                  <div className="w-full bg-border rounded-full h-2">
                    <div
                      className="bg-secondary h-2 rounded-full"
                      style={{
                        width: `${users.length > 0 ? (staffCount / users.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Portal Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-primary/5 rounded-lg border border-primary/20">
                  <Eye className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Document Management</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Secure read-only access to {totalDocuments} documents
                      across {folders.length} folders
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-accent/5 rounded-lg border border-accent/20">
                  <Eye className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Role-Based Access</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {users.length} users with controlled folder permissions
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-secondary/5 rounded-lg border border-secondary/20">
                  <Eye className="w-5 h-5 text-secondary flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-medium">Announcements</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Company-wide communication system for all staff members
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User List */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              User Directory
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border">
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                      Name
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                      Email
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                      Role
                    </th>
                    <th className="text-left py-3 px-4 font-medium text-muted-foreground">
                      Department
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-border/50 hover:bg-accent/5 transition-colors"
                    >
                      <td className="py-3 px-4 font-medium">
                        {user.full_name}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {user.email}
                      </td>
                      <td className="py-3 px-4">
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize">
                          {user.role}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {user.department || "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
