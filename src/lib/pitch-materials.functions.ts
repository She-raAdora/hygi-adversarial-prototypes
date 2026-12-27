import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertVerifiedAdmin } from "@/lib/adminAssurance";
import { getPitchMaterial, type PitchMaterialFile } from "@/lib/pitchMaterials";

const PAGE_SIZE = 50;

function bytesToBase64(bytes: Uint8Array) {
  let binary = "";
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

/**
 * Release a private pitch file only after the administrator check, and write
 * its audit record before returning any file content to the browser.
 */
export const downloadPitchMaterial = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { file: string }) => {
    const material = getPitchMaterial(input?.file ?? "");
    if (!material) throw new Error("Unknown pitch material.");
    return { file: material.file };
  })
  .handler(async ({ data, context }) => {
    await assertVerifiedAdmin(context);
    const material = getPitchMaterial(data.file);
    if (!material) throw new Error("Unknown pitch material.");

    const { data: blob, error } = await context.supabase.storage
      .from("pitch-materials")
      .download(material.file);
    if (error || !blob) throw new Error("Couldn't download that pitch material.");

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = typeof context.claims["email"] === "string" ? context.claims["email"] : null;
    const { error: auditError } = await supabaseAdmin.from("pitch_material_downloads").insert({
      admin_user_id: context.userId,
      admin_email: email,
      file_name: material.file,
    });
    if (auditError) throw auditError;

    return {
      fileName: material.file,
      contentType: material.contentType,
      base64: bytesToBase64(new Uint8Array(await blob.arrayBuffer())),
    };
  });

export type PitchDownloadAuditEntry = {
  id: string;
  adminUserId: string;
  adminEmail: string | null;
  fileName: PitchMaterialFile;
  downloadedAt: string;
};

/** Verified administrators can review the complete history in newest-first pages. */
export const getPitchMaterialDownloads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { page?: number } | undefined) => ({
    page:
      typeof input?.page === "number" && Number.isFinite(input.page)
        ? Math.max(0, Math.floor(input.page))
        : 0,
  }))
  .handler(async ({ data, context }) => {
    await assertVerifiedAdmin(context);
    const from = data.page * PAGE_SIZE;
    const { data: rows, error, count } = await context.supabase
      .from("pitch_material_downloads")
      .select("id, admin_user_id, admin_email, file_name, downloaded_at", { count: "exact" })
      .order("downloaded_at", { ascending: false })
      .order("id", { ascending: false })
      .range(from, from + PAGE_SIZE - 1);
    if (error) throw error;

    return {
      entries: (rows ?? []).map((row) => ({
        id: row.id,
        adminUserId: row.admin_user_id,
        adminEmail: row.admin_email,
        fileName: row.file_name as PitchMaterialFile,
        downloadedAt: row.downloaded_at,
      })),
      total: count ?? 0,
      page: data.page,
      pageSize: PAGE_SIZE,
    };
  });
