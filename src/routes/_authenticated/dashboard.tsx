import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import {
  BarChart3,
  FileText,
  Inbox,
  Link2,
  Mic,
  Presentation,
  ScanSearch,
  Settings,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

import { getSiteStats } from "@/lib/dashboard.functions";
import {
  downloadPitchMaterial,
  getPitchMaterialDownloads,
} from "@/lib/pitch-materials.functions";
import { getPitchMaterial, PITCH_MATERIALS, type PitchMaterialFile } from "@/lib/pitchMaterials";
import { lessons } from "@/lib/lessons";
import { LessonMetricsPanel } from "@/components/LessonMetricsPanel";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Admin Dashboard — Hygi" },
      {
        name: "description",
        content:
          "Admin overview for Hygi: contact requests, latest SEO scan health, curriculum size, and quick links to analytics and access management.",
      },
      { property: "og:title", content: "Admin Dashboard — Hygi" },
      {
        property: "og:description",
        content:
          "Admin overview for Hygi: contact requests, latest SEO scan health, curriculum size, and quick links to analytics and access management.",
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "https://digitalhygiene.app/dashboard" },
      { name: "robots", content: "noindex" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://digitalhygiene.app/dashboard" }],
  }),
  component: DashboardPage,
});

const quickLinks = [
  { to: "/insights", label: "Analytics & SEO health", icon: BarChart3 },
  { to: "/backlinks", label: "Backlink monitoring", icon: Link2 },
  { to: "/admin", label: "Manage admin access", icon: Users },
  { to: "/settings", label: "Account security", icon: Settings },
  { to: "/lessons", label: "View the curriculum", icon: ShieldCheck },
] as const;

const pitchIcons: Record<PitchMaterialFile, LucideIcon> = {
  "Hygi_Pitch_Deck_v2.pdf": Presentation,
  "Hygi_One_Pager_v2.pdf": FileText,
  "Hygi_Talk_Track_v2.md": Mic,
};

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 text-3xl font-semibold tracking-tight">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

function DashboardPage() {
  const queryClient = useQueryClient();
  const fetchStats = useServerFn(getSiteStats);
  const fetchPitchDownloads = useServerFn(getPitchMaterialDownloads);
  const downloadPitch = useServerFn(downloadPitchMaterial);
  const { data, isPending, isError } = useQuery({
    queryKey: ["site-stats"],
    queryFn: () => fetchStats(),
    staleTime: 60_000,
  });
  const [pitchError, setPitchError] = useState<string | null>(null);
  const [historyPage, setHistoryPage] = useState(0);
  const historyQuery = useQuery({
    queryKey: ["pitch-material-downloads", historyPage],
    queryFn: () => fetchPitchDownloads({ data: { page: historyPage } }),
    enabled: data?.allowed === true,
  });
  const downloadMutation = useMutation({
    mutationFn: (file: PitchMaterialFile) => downloadPitch({ data: { file } }),
    onSuccess: (result) => {
      try {
        const bytes = Uint8Array.from(atob(result.base64), (character) => character.charCodeAt(0));
        const blob = new Blob([bytes], { type: result.contentType });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = result.fileName;
        anchor.click();
        URL.revokeObjectURL(url);
      } catch {
        setPitchError("The file was recorded, but your browser couldn't save it. Try again.");
        return;
      }
      setPitchError(null);
      setHistoryPage(0);
      void queryClient.invalidateQueries({ queryKey: ["pitch-material-downloads"] });
    },
    onError: () => {
      setPitchError(
        "Couldn't download that file. Administrator access with a confirmed authenticator code is required.",
      );
    },
  });
  const history = historyQuery.data;
  const hasNextHistoryPage = history
    ? (history.page + 1) * history.pageSize < history.total
    : false;

  return (
    <main id="main-content" className="mx-auto max-w-5xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Dashboard</h1>
      <p className="mt-3 text-sm text-muted-foreground">
        {data?.email ? `Signed in as ${data.email}. ` : ""}A quick read on the site plus shortcuts to
        the admin tools.
      </p>

      {isPending ? (
        <p className="mt-10 text-sm text-muted-foreground" aria-live="polite">
          Loading site stats…
        </p>
      ) : isError ? (
        <p className="mt-10 text-sm text-destructive-strong">
          Couldn't load site stats — admin access is required to view them.
        </p>
      ) : !data.allowed ? (
        <div className="mt-10 rounded-2xl border border-border bg-card p-6">
          <p className="text-sm text-muted-foreground">
            This account doesn't have admin access yet. If no administrator exists, you can claim
            the first admin seat.
          </p>
          <Link
            to="/admin"
            className="mt-4 inline-flex items-center rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go to admin access
          </Link>
        </div>
      ) : (
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat
            label="Contact requests"
            value={String(data.contactRequests)}
            hint={`${data.contactRequestsLast7Days} in the last 7 days`}
          />
          <Stat label="Lessons live" value={String(lessons.length)} hint="Each with a pop quiz" />
          <Stat
            label="Quiz questions"
            value={String(lessons.reduce((n, l) => n + l.quiz.length, 0))}
            hint="Across the curriculum"
          />
          <Stat
            label="Latest SEO scan"
            value={
              data.latestScan ? `${data.latestScan.failingCount} failing` : "No scans yet"
            }
            hint={
              data.latestScan
                ? `${data.latestScan.passingCount} passing — ${new Date(
                    data.latestScan.ranAt,
                  ).toLocaleDateString()}`
                : "Weekly scan runs automatically"
            }
          />
        </div>
      )}

      <h2 className="mt-14 text-xl font-semibold tracking-tight">Lesson metrics</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Anonymous, aggregate activity from every visitor who opted in to analytics.
      </p>
      <div className="mt-4">
        <LessonMetricsPanel />
      </div>

      <h2 className="mt-14 text-xl font-semibold tracking-tight">Quick links</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {quickLinks.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <Link
              to={to}
              className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 text-sm font-medium transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <span
                aria-hidden="true"
                className="flex h-9 w-9 items-center justify-center rounded-xl"
                style={{ background: "var(--gradient-soft)" }}
              >
                <Icon className="h-4 w-4" />
              </span>
              {label}
            </Link>
          </li>
        ))}
      </ul>

      {data?.allowed ? (
        <>
          <h2 className="mt-14 text-xl font-semibold tracking-tight">Pitch bundle</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Latest version, matching the modernized curriculum and NIST/CISA sourcing. Private:
            only verified administrators can download these.
          </p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {PITCH_MATERIALS.map(({ file, label, hint }) => {
              const Icon = pitchIcons[file];
              return (
                <li key={file}>
                  <button
                    type="button"
                    onClick={() => downloadMutation.mutate(file)}
                    disabled={downloadMutation.isPending}
                    className="flex w-full items-start gap-3 rounded-2xl border border-border bg-card p-4 text-left text-sm font-medium transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:opacity-60"
                  >
                    <span
                      aria-hidden="true"
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ background: "var(--gradient-soft)" }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <span>
                      {label}
                      <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                        {hint}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {downloadMutation.isPending ? (
            <p role="status" className="mt-3 text-sm text-muted-foreground">
              Preparing your private download…
            </p>
          ) : null}
          {pitchError ? (
            <p role="alert" className="mt-3 text-sm text-destructive-strong">{pitchError}</p>
          ) : null}

          <section aria-labelledby="pitch-download-history" className="mt-10 border-t border-border pt-8">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 id="pitch-download-history" className="text-xl font-semibold tracking-tight">
                  Download history
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                  Who downloaded each private file, newest first.
                </p>
              </div>
              {history ? (
                <p className="text-xs text-muted-foreground">{history.total} total</p>
              ) : null}
            </div>
            {historyQuery.isPending ? (
              <p role="status" className="mt-4 text-sm text-muted-foreground">
                Loading download history…
              </p>
            ) : historyQuery.isError ? (
              <p role="alert" className="mt-4 text-sm text-destructive-strong">
                Couldn't load download history. Try again.
              </p>
            ) : history?.entries.length ? (
              <>
                <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card">
                  {history.entries.map((entry) => (
                    <li key={entry.id} className="p-4">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <p className="text-sm font-medium">
                          {getPitchMaterial(entry.fileName)?.label ?? entry.fileName}
                        </p>
                        <time
                          dateTime={entry.downloadedAt}
                          className="text-xs text-muted-foreground"
                        >
                          {new Date(entry.downloadedAt).toLocaleString()}
                        </time>
                      </div>
                      <p className="mt-1 break-words text-xs text-muted-foreground">
                        {entry.adminEmail ?? `Administrator account ${entry.adminUserId.slice(0, 8)}…`}
                      </p>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setHistoryPage((page) => Math.max(0, page - 1))}
                    disabled={historyPage === 0 || historyQuery.isFetching}
                    className="rounded-xl border border-input px-3 py-2 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
                  >
                    Previous
                  </button>
                  <p className="text-xs text-muted-foreground">Page {historyPage + 1}</p>
                  <button
                    type="button"
                    onClick={() => setHistoryPage((page) => page + 1)}
                    disabled={!hasNextHistoryPage || historyQuery.isFetching}
                    className="rounded-xl border border-input px-3 py-2 text-sm font-medium transition-colors hover:bg-accent disabled:opacity-50"
                  >
                    Next
                  </button>
                </div>
              </>
            ) : (
              <p className="mt-4 text-sm text-muted-foreground">No downloads recorded yet.</p>
            )}
          </section>
        </>
      ) : null}



      <p className="mt-12 flex items-center gap-2 text-xs text-muted-foreground">
        <ScanSearch className="h-3.5 w-3.5" aria-hidden="true" />
        Learner progress is stored on each device, so per-user quiz data isn't visible here.
        <Inbox className="sr-only" aria-hidden="true" />
      </p>
    </main>
  );
}