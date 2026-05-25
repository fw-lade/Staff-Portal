"use server";

import { createClient } from "./server";
import { redirect } from "next/navigation";

export async function signIn(email: string, password: string) {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return { success: false, error: error.message };
  }

  // Log the login
  if (data.user) {
    try {
      await supabase.from("login_logs").insert({
        user_id: data.user.id,
      });
    } catch (logError) {
      console.error(" Error logging login:", logError);
      // Don't fail the sign-in if logging fails
    }
  }

  redirect("/dashboard");
}

export async function updatePassword(newPassword: string) {
  const supabase = await createClient();

  const { error } = await supabase.auth.updateUser({
    password: newPassword,
  });

  if (error) {
    return { error: error.message };
  }

  return { success: true };
}

export async function signOut() {
  const supabase = await createClient();

  await supabase.auth.signOut();

  redirect("/login");
}

export async function getCurrentUser() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  return user;
}

export async function getUserProfile() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id);

  if (error || !data || data.length === 0) {
    // Create a default profile if it doesn't exist
    const { data: newProfile, error: createError } = await supabase
      .from("profiles")
      .insert({
        id: user.id,
        email: user.email,
        full_name: user.user_metadata?.display_name || "Staff",
        role: user.user_metadata?.role || "staff",
      })
      .select()
      .single();

    if (createError) {
      console.error(" Error creating profile:", createError);
      return null;
    }

    return newProfile;
  }

  return data[0];
}
