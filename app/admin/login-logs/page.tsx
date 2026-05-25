"use client";

import { useState, useEffect } from "react";
import { Navigation } from "@/components/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getWeeklyLoginLogs,
  getLoginStatsForWeek,
  getUserLoginHistory,
} from "@/lib/supabase/login-logs";
import { format, startOfWeek, subWeeks } from "date-fns";
import {
  Calendar,
  Eye,
  BarChart3,
  Users,
  TrendingUp,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

interface WeeklyLog {
  week: string;
  user_id: string;
  full_name: string;
  email: string;
  department: string;
  login_count: number;
  first_login: string;
  last_login: string;
}

export default function LoginLogsPage() {
  const [weeklyLogs, setWeeklyLogs] = useState<WeeklyLog[]>([]);
  const [currentWeekStats, setCurrentWeekStats] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<string | null>(null);
  const [userHistory, setUserHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentWeek, setCurrentWeek] = useState(new Date());

  useEffect(() => {
    loadData();
  }, [currentWeek]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [logsResult, statsResult] = await Promise.all([
        getWeeklyLoginLogs(),
        getLoginStatsForWeek(currentWeek),
      ]);

      if (logsResult.error) {
        setError(logsResult.error);
        return;
      }

      setWeeklyLogs(logsResult.data || []);
      setCurrentWeekStats(statsResult.data || []);
    } catch (err) {
      console.error(" Error loading login logs:", err);
      setError("Failed to load login logs");
    } finally {
      setLoading(false);
    }
  };

  const loadUserHistory = async (userId: string) => {
    try {
      const result = await getUserLoginHistory(userId);
      if (result.error) {
        setError(result.error);
        return;
      }
      setUserHistory(result.data || []);
      setSelectedUser(userId);
    } catch (err) {
      console.error(" Error loading user history:", err);
    }
  };

  const handlePreviousWeek = () => {
    setCurrentWeek((prev) => subWeeks(prev, 1));
  };

  const handleNextWeek = () => {
    setCurrentWeek(
      (prev) => new Date(prev.getTime() + 7 * 24 * 60 * 60 * 1000),
    );
  };

  const currentWeekStart = startOfWeek(currentWeek);
  const currentWeekEnd = new Date(
    currentWeekStart.getTime() + 7 * 24 * 60 * 60 * 1000,
  );

  const totalLogins = currentWeekStats.reduce(
    (sum, user) => sum + user.logins.length,
    0,
  );
  const activeUsers = currentWeekStats.length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Navigation />
        <main className="container mx-auto py-8 px-4">
          <p className="text-muted-foreground">Loading login logs...</p>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-accent/5">
      <Navigation />
      <main className="container mx-auto py-8 px-4">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
              <Calendar className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-4xl font-bold">User Login Logs</h1>
              <p className="text-muted-foreground mt-1">
                Track staff engagement and portal usage
              </p>
            </div>
          </div>
        </div>

        {error && (
          <Card className="border-destructive/50 bg-destructive/5 mb-8">
            <CardContent className="pt-6">
              <p className="text-destructive">{error}</p>
            </CardContent>
          </Card>
        )}

        {/* Week Navigation */}
        <Card className="mb-8">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <Button variant="outline" size="sm" onClick={handlePreviousWeek}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <div className="text-center">
                <p className="text-sm font-medium">
                  {format(currentWeekStart, "MMM dd")} -{" "}
                  {format(currentWeekEnd, "MMM dd, yyyy")}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleNextWeek}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Card className="border-l-4 border-l-primary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Total Logins
                  </p>
                  <p className="text-3xl font-bold text-primary mt-2">
                    {totalLogins}
                  </p>
                </div>
                <TrendingUp className="w-10 h-10 text-primary/30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-accent">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Active Users
                  </p>
                  <p className="text-3xl font-bold text-accent mt-2">
                    {activeUsers}
                  </p>
                </div>
                <Users className="w-10 h-10 text-accent/30" />
              </div>
            </CardContent>
          </Card>

          <Card className="border-l-4 border-l-secondary">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground font-medium">
                    Avg per User
                  </p>
                  <p className="text-3xl font-bold text-secondary mt-2">
                    {activeUsers > 0
                      ? (totalLogins / activeUsers).toFixed(1)
                      : 0}
                  </p>
                </div>
                <BarChart3 className="w-10 h-10 text-secondary/30" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Weekly Summary */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Weekly Login Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                {currentWeekStats.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No login activity this week
                  </p>
                ) : (
                  <div className="space-y-3 max-h-96 overflow-y-auto">
                    {currentWeekStats.map((user) => (
                      <div
                        key={user.userId}
                        className="flex items-center justify-between p-3 bg-accent/5 rounded-lg border border-accent/20 hover:border-accent/50 transition-colors cursor-pointer"
                        onClick={() => loadUserHistory(user.userId)}
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {user.userName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {user.email}
                          </p>
                        </div>
                        <div className="text-right ml-4 flex-shrink-0">
                          <p className="text-lg font-bold text-primary">
                            {user.logins.length}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            logins
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* User History */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Eye className="w-4 h-4" />
                User Details
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedUser ? (
                <div className="space-y-4">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">
                      RECENT LOGINS
                    </p>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                      {userHistory.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                          No login history
                        </p>
                      ) : (
                        userHistory.slice(0, 10).map((log, idx) => (
                          <div
                            key={idx}
                            className="text-xs p-2 bg-muted rounded"
                          >
                            <p className="font-medium">
                              {format(new Date(log.login_at), "MMM dd, yyyy")}
                            </p>
                            <p className="text-muted-foreground">
                              {format(new Date(log.login_at), "HH:mm:ss")}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-8">
                  Click on a user to see details
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
