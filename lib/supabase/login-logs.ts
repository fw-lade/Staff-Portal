"use server";

import { createClient } from "./server";
import { getCurrentUser } from "./auth";

export async function logUserLogin() {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();

    if (!user) return { error: "Not authenticated" };

    // Get user agent and basic info
    const userAgent =
      typeof navigator !== "undefined" ? navigator.userAgent : "unknown";

    const { data, error } = await supabase
      .from("login_logs")
      .insert({
        user_id: user.id,
        user_agent: userAgent,
      })
      .select();

    if (error) {
      console.error(" Error logging login:", error);
      return { error: error.message };
    }

    return { success: true, data: data?.[0] };
  } catch (error) {
    console.error(" Error in logUserLogin:", error);
    return { error: "Failed to log login" };
  }
}

export async function getWeeklyLoginLogs() {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();

    if (!user) return { error: "Not authenticated" };

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return { error: "Unauthorized: Admin access required" };
    }

    // Get weekly login summary
    const { data, error } = await supabase
      .from("weekly_login_summary")
      .select("*")
      .order("week", { ascending: false });

    if (error) {
      console.error(" Error fetching weekly login logs:", error);
      return { error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error(" Error in getWeeklyLoginLogs:", error);
    return { error: "Failed to fetch login logs" };
  }
}

export async function getUserLoginHistory(userId: string) {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();

    if (!user) return { error: "Not authenticated" };

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return { error: "Unauthorized: Admin access required" };
    }

    // Get login history for specific user
    const { data, error } = await supabase
      .from("login_logs")
      .select("*")
      .eq("user_id", userId)
      .order("login_at", { ascending: false })
      .limit(50);

    if (error) {
      console.error(" Error fetching user login history:", error);
      return { error: error.message };
    }

    return { success: true, data: data || [] };
  } catch (error) {
    console.error(" Error in getUserLoginHistory:", error);
    return { error: "Failed to fetch user login history" };
  }
}

export async function getLoginStatsForWeek(weekStart?: Date) {
  try {
    const supabase = await createClient();
    const user = await getCurrentUser();

    if (!user) return { error: "Not authenticated" };

    // Check if user is admin
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profileError || profile?.role !== "admin") {
      return { error: "Unauthorized: Admin access required" };
    }

    // Default to current week
    const now = weekStart || new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 7);

    const { data, error } = await supabase
      .from("login_logs")
      .select("user_id, profiles(full_name, email, role), login_at")
      .gte("login_at", startOfWeek.toISOString())
      .lt("login_at", endOfWeek.toISOString())
      .order("login_at", { ascending: false });

    if (error) {
      console.error(" Error fetching week stats:", error);
      return { error: error.message };
    }

    // Group by user
    const grouped = (data || []).reduce(
      (acc, log) => {
        const userId = log.user_id;
        if (!acc[userId]) {
          acc[userId] = {
            userId,
            userName: log.profiles?.full_name || "Unknown",
            email: log.profiles?.email || "",
            role: log.profiles?.role || "staff",
            logins: [],
          };
        }
        acc[userId].logins.push(log.login_at);
        return acc;
      },
      {} as Record<string, any>,
    );

    return { success: true, data: Object.values(grouped) };
  } catch (error) {
    console.error(" Error in getLoginStatsForWeek:", error);
    return { error: "Failed to fetch weekly stats" };
  }
}
