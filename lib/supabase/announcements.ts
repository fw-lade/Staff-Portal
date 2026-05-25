"use server";

import { createClient } from "./server";
import { getCurrentUser } from "./auth";

export async function getAnnouncements() {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return [];

  // Fetch active announcements for all users
  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(" Error fetching announcements:", error);
    return [];
  }

  return data || [];
}

export async function getAnnouncementById(id: string) {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("announcements")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error(" Error fetching announcement:", error);
    return null;
  }

  return data;
}
