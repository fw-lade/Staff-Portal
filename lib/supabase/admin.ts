"use server";

import { createClient } from "./server";
import { getCurrentUser } from "./auth";

export async function getAllUsers() {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return [];

  // Check if user is admin (you can implement role-based logic here)
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    return [];
  }

  // Get all users
  const { data: users, error } = await supabase
    .from("profiles")
    .select("*")
    .order("full_name", { ascending: true });

  if (error) {
    console.error("Error fetching users:", error);
    return [];
  }

  return users || [];
}

export async function getFolderAccess(userId: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return [];

  // Check if user is admin
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    return [];
  }

  // Get folder access for the specified user
  const { data: access, error } = await supabase
    .from("folder_access")
    .select("folder_id")
    .eq("user_id", userId);

  if (error) {
    console.error("Error fetching folder access:", error);
    return [];
  }

  return access.map((a) => a.folder_id) || [];
}

export async function getAllFolders() {
  const supabase = await createClient();

  const { data: folders, error } = await supabase
    .from("folders")
    .select("*")
    .order("name", { ascending: true });

  if (error) {
    console.error("Error fetching folders:", error);
    return [];
  }

  return folders || [];
}

export async function updateUserFolderAccess(
  userId: string,
  folderIds: string[],
) {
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
    return { error: "Unauthorized" };
  }

  // Delete existing access
  const { error: deleteError } = await supabase
    .from("folder_access")
    .delete()
    .eq("user_id", userId);

  if (deleteError) {
    console.error("Error deleting folder access:", deleteError);
    return { error: "Failed to update access" };
  }

  // Add new access entries
  if (folderIds.length > 0) {
    const accessEntries = folderIds.map((folderId) => ({
      user_id: userId,
      folder_id: folderId,
    }));

    const { error: insertError } = await supabase
      .from("folder_access")
      .insert(accessEntries);

    if (insertError) {
      console.error("Error inserting folder access:", insertError);
      return { error: "Failed to update access" };
    }
  }

  return { success: true };
}

export async function createAnnouncement(title: string, content: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("announcements")
    .insert({
      title,
      content,
      is_active: true,
      created_by: user.id,
    })
    .select();

  if (error) {
    console.error(" Error creating announcement:", error);
    return { error: error.message || "Failed to create announcement" };
  }

  return { success: true, data: data?.[0] };
}

export async function createFolder(name: string, description: string = "") {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("folders")
    .insert({
      name,
      description,
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error(" Error creating folder:", error);
    return { error: error.message || "Failed to create folder" };
  }

  return { success: true, data };
}

export async function uploadDocument(
  folderId: string,
  fileName: string,
  fileUrl: string,
  fileSize: number,
) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("documents")
    .insert({
      folder_id: folderId,
      title: fileName,
      file_path: fileUrl,
      file_size: fileSize,
      file_type: fileName.split(".").pop() || "unknown",
      uploaded_by: user.id,
    })
    .select()
    .single();

  if (error) {
    console.error(" Error uploading document:", error);
    return { error: error.message || "Failed to upload document" };
  }

  return { success: true, data };
}

export async function seedUsers() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return {
        success: false,
        error:
          "Missing Supabase environment variables. Please add SUPABASE_SERVICE_ROLE_KEY to your environment variables.",
      };
    }

    const testUsers = [
      {
        email: "admin@example.com",
        password: "SecurePassword123!",
        user_metadata: {
          display_name: "Admin User",
          role: "admin",
        },
      },
      {
        email: "staff@example.com",
        password: "SecurePassword123!",
        user_metadata: {
          display_name: "Staff Member",
          role: "staff",
        },
      },
      {
        email: "manager@example.com",
        password: "SecurePassword123!",
        user_metadata: {
          display_name: "Manager",
          role: "manager",
        },
      },
    ];

    const createdUsers = [];

    for (const user of testUsers) {
      try {
        const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${supabaseServiceKey}`,
            apikey: supabaseServiceKey,
          },
          body: JSON.stringify({
            email: user.email,
            password: user.password,
            email_confirm: true,
            user_metadata: user.user_metadata,
          }),
        });

        const data = await response.json();

        if (!response.ok) {
          if (data.code === "user_already_exists") {
            createdUsers.push({
              email: user.email,
              status: "already_exists",
            });
          } else {
            throw new Error(data.message || "Failed to create user");
          }
        } else {
          // Create profile for newly created user
          try {
            await fetch(`${supabaseUrl}/rest/v1/profiles`, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${supabaseServiceKey}`,
                apikey: supabaseServiceKey,
              },
              body: JSON.stringify({
                id: data.id,
                email: user.email,
                full_name: user.user_metadata.display_name || "Staff",
                role: user.user_metadata.role || "staff",
              }),
            });
          } catch (profileError) {
            console.error(
              ` Error creating profile for ${user.email}:`,
              profileError,
            );
          }

          createdUsers.push({
            email: user.email,
            status: "created",
            id: data.id,
          });
        }
      } catch (error) {
        console.error(` Error creating user ${user.email}:`, error);
        throw error;
      }
    }

    return {
      success: true,
      users: createdUsers,
    };
  } catch (error) {
    console.error(" Error seeding users:", error);
    return {
      success: false,
      error: (error as Error).message || "Failed to seed users",
    };
  }
}

export async function createUser(
  email: string,
  password: string,
  displayName: string,
  role: "admin" | "staff" | "manager" = "staff",
) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      return {
        success: false,
        error: "Missing Supabase environment variables.",
      };
    }

    console.log(" Creating user:", email);

    const response = await fetch(`${supabaseUrl}/auth/v1/admin/users`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${supabaseServiceKey}`,
        apikey: supabaseServiceKey,
      },
      body: JSON.stringify({
        email,
        password,
        email_confirm: true,
        user_metadata: {
          display_name: displayName,
          role,
        },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      if (data.code === "user_already_exists") {
        return {
          success: false,
          error: "User already exists with this email.",
        };
      }
      console.error(" Supabase error:", data);
      throw new Error(data.message || "Failed to create user");
    }

    // Create profile for the new user
    try {
      await fetch(`${supabaseUrl}/rest/v1/profiles`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${supabaseServiceKey}`,
          apikey: supabaseServiceKey,
        },
        body: JSON.stringify({
          id: data.id,
          email,
          full_name: displayName,
          role,
        }),
      });
    } catch (profileError) {
      console.error(" Error creating profile:", profileError);
    }

    return {
      success: true,
      userId: data.id,
      email,
    };
  } catch (error) {
    console.error(" Error creating user:", error);
    return {
      success: false,
      error: (error as Error).message || "Failed to create user",
    };
  }
}

export async function updateFolder(
  folderId: string,
  name: string,
  description: string = "",
) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { data, error } = await supabase
    .from("folders")
    .update({
      name,
      description,
      updated_at: new Date().toISOString(),
    })
    .eq("id", folderId)
    .select()
    .single();

  if (error) {
    console.error(" Error updating folder:", error);
    return { error: error.message || "Failed to update folder" };
  }

  return { success: true, data };
}

export async function deleteFolder(folderId: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase.from("folders").delete().eq("id", folderId);

  if (error) {
    console.error(" Error deleting folder:", error);
    return { error: error.message || "Failed to delete folder" };
  }

  return { success: true };
}

export async function updateDocument(
  documentId: string,
  title: string,
  description?: string,
) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const updateData: any = {
    title,
    updated_at: new Date().toISOString(),
  };

  if (description !== undefined) {
    updateData.description = description;
  }

  const { data, error } = await supabase
    .from("documents")
    .update(updateData)
    .eq("id", documentId)
    .select()
    .single();

  if (error) {
    console.error(" Error updating document:", error);
    return { error: error.message || "Failed to update document" };
  }

  return { success: true, data };
}

export async function deleteDocument(documentId: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", documentId);

  if (error) {
    console.error(" Error deleting document:", error);
    return { error: error.message || "Failed to delete document" };
  }

  return { success: true };
}

export async function deleteUser(userId: string) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { error: "Not authenticated" };

  // Only admins can delete users
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || profile?.role !== "admin") {
    return { error: "Unauthorized: Only admins can delete users" };
  }

  // Prevent deleting yourself
  if (userId === user.id) {
    return { error: "Cannot delete your own account" };
  }

  try {
    // First delete all folder access for this user
    await supabase.from("folder_access").delete().eq("user_id", userId);

    // Then delete from profiles table (which cascades to auth.users)
    const { error: deleteError } = await supabase
      .from("profiles")
      .delete()
      .eq("id", userId);

    if (deleteError) {
      console.error(" Error deleting user:", deleteError);
      return { error: deleteError.message || "Failed to delete user" };
    }

    return { success: true };
  } catch (error) {
    console.error(" Error deleting user:", error);
    return {
      error: "Failed to delete user. The user may have already been deleted.",
    };
  }
}
