import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { assertSessionVerified } from "@/lib/adminAssurance";

/** Admin-only site stats for the dashboard overview. */
export const getSiteStats = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdmin, error: roleError } = await context.supabase.rpc(
      "current_user_has_role",
      { _role: "admin" },
    );
    if (roleError) throw roleError;
    const email = (context.claims["email"] as string | undefined) ?? null;
    // Signed in but not an admin yet is a normal state (e.g. before the first
    // admin seat is claimed), so report it instead of throwing.
    if (isAdmin !== true) {
      return { allowed: false as const, email };
    }
    assertSessionVerified(context.claims);

    // Counts only: verified admins cannot read contact emails or messages.
    const [counts, scans] = await Promise.all([
      context.supabase.rpc("contact_request_counts"),
      context.supabase
        .from("seo_scan_runs")
        .select("ran_at, status, failing_count, passing_count")
        .order("ran_at", { ascending: false })
        .limit(1),
    ]);

    if (counts.error) throw counts.error;
    const contactCounts = counts.data?.[0] ?? null;
    const latestScan = scans.data?.[0] ?? null;
    return {
      allowed: true as const,
      email,
      contactRequests: Number(contactCounts?.total ?? 0),
      contactRequestsLast7Days: Number(contactCounts?.last_7_days ?? 0),
      latestScan: latestScan
        ? {
            ranAt: latestScan.ran_at,
            status: latestScan.status,
            failingCount: latestScan.failing_count,
            passingCount: latestScan.passing_count,
          }
        : null,
    };
  });
