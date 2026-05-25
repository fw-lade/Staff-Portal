import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/supabase/auth";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ documentId: string }> }, // ← note the type change
) {
  try {
    // Await the params Promise first
    const params = await context.params;
    const documentId = params.documentId;

    const folderId = request.nextUrl.searchParams.get("folderId");

    console.log("Requested documentId:", documentId); // should now be correct
    console.log("Requested folderId:", folderId);

    if (!folderId) {
      return NextResponse.json({ error: "Missing folderId" }, { status: 400 });
    }

    if (!documentId) {
      return NextResponse.json(
        { error: "Missing documentId" },
        { status: 400 },
      );
    }

    const supabase = await createClient();
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    console.log("User ID:", user.id);

    // Verify user has access to this folder
    const { data: access, error: accessError } = await supabase
      .from("folder_access")
      .select("*")
      .eq("user_id", user.id)
      .eq("folder_id", folderId)
      .single();

    console.log("Folder access result:", { access, accessError });

    if (accessError || !access) {
      return NextResponse.json({ error: "Access denied" }, { status: 403 });
    }

    // Get document info
    const { data: document, error: docError } = await supabase
      .from("documents")
      .select("*")
      .eq("id", documentId) // ← now safe
      .eq("folder_id", folderId)
      .single();

    console.log("Document query result:", { document, docError });

    if (docError || !document) {
      return NextResponse.json(
        { error: "Document not found", details: docError?.message },
        { status: 404 },
      );
    }

    return NextResponse.json({
      id: document.id,
      name: document.title,
      file_url: document.file_path || document.file_url, // handle both column names if needed
    });
  } catch (error) {
    console.error("Error fetching document:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
