import Link from "next/link";
import { Activity, AlertTriangle, Bug, CheckCircle2, CircleSlash, KeyRound, ServerCrash, ShieldAlert } from "lucide-react";
import { createAdminClient } from "@/lib/supabase/admin";
import { Pill } from "@/components/ui/pill";
import { cn, timeAgo } from "@/lib/utils";
import { RULES } from "@/lib/monitoring/detect";
import { EmailDigestButton, ResolveButton, RunChecksButton } from "@/components/hub/logs-actions";

export const metadata = { title: "Platform logs — WHRD Hub" };
export const dynamic = "force-dynamic";

/**
 * Platform logs, for Hub super administrators (the (community) layout already requires
 * profiles.is_hub_admin). Shows whether the services the Hub depends on are working, attacks
 * the detection rules have spotted, and the event log underneath. See lib/monitoring/.
 */

type Filter = "all" | "health" | "security" | "error" | "people";
/** Errors people met in the browser (components/monitoring/error-watcher.tsx), by source. */
const PEOPLE_SOURCES = ["toast", "shown", "browser", "crash"];
const SOURCE_LABEL: Record<string, string> = { toast: "error toast", shown: "error on the page", browser: "browser error", crash: "page crashed" };
const FILTERS: { id: Filter; label: string }[] = [
  { id: "all", label: "Everything" },
  { id: "health", label: "Outages" },
  { id: "security", label: "Security" },
  { id: "people", label: "Seen by people" },
  { id: "error", label: "All errors" },
];

interface ServiceRow { service: string; label: string; status: string; latency_ms: number | null; message: string | null; checked_at: string; since: string }
interface EventRow {
  id: number; kind: string; severity: string; source: string; message: string; detail: Record<string, unknown>;
  ip_prefix: string | null; hits: number; first_seen_at: string; last_seen_at: string; resolved_at: string | null;
}

const STATUS = {
  up: { label: "Working", tone: "green", icon: CheckCircle2 },
  degraded: { label: "Degraded", tone: "amber", icon: AlertTriangle },
  down: { label: "Down", tone: "red", icon: ServerCrash },
  unknown: { label: "Not checked", tone: "slate", icon: CircleSlash },
} as const;

/** A server-rendered page: "now" is the moment of the request. */
const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000).toISOString();

const SEVERITY_DOT: Record<string, string> = { critical: "bg-rose-500", warning: "bg-amber-500", info: "bg-slate-400" };

export default async function PlatformLogsPage({ searchParams }: { searchParams: Promise<{ show?: string; resolved?: string }> }) {
  const sp = await searchParams;
  const filter: Filter = FILTERS.some((f) => f.id === sp.show) ? (sp.show as Filter) : "all";
  const showResolved = sp.resolved === "1";
  const db = createAdminClient();
  const dayAgo = hoursAgo(24);

  let events = db
    .from("platform_events")
    .select("id, kind, severity, source, message, detail, ip_prefix, hits, first_seen_at, last_seen_at, resolved_at")
    .order("last_seen_at", { ascending: false })
    .limit(150);
  if (filter === "people") events = events.eq("kind", "error").in("source", PEOPLE_SOURCES);
  else if (filter !== "all") events = events.eq("kind", filter);
  if (!showResolved) events = events.is("resolved_at", null);

  const [statusRes, eventsRes, dayRes, attacksRes] = await Promise.all([
    db.from("platform_service_status").select("service, label, status, latency_ms, message, checked_at, since").order("service"),
    events,
    db.from("platform_events").select("kind, source, hits").gte("last_seen_at", dayAgo).limit(5000),
    db.from("platform_events").select("id, severity, source, message, detail, ip_prefix, hits, first_seen_at, last_seen_at, resolved_at, kind")
      .eq("source", "attack").is("resolved_at", null).gte("last_seen_at", dayAgo).order("last_seen_at", { ascending: false }),
  ]);

  // The tables come with supabase/026_platform_logs.sql; until it is applied, say so plainly.
  const missing = [statusRes.error, eventsRes.error].find((e) => e && /platform_|does not exist|schema cache|not found/i.test(e.message));
  if (missing) return <SetupNeeded message={missing.message} />;

  const services = (statusRes.data ?? []) as ServiceRow[];
  const list = (eventsRes.data ?? []) as EventRow[];
  const attacks = (attacksRes.data ?? []) as EventRow[];
  const day = (dayRes.data ?? []) as { kind: string; source: string; hits: number }[];
  const sum = (f: (r: { kind: string; source: string }) => boolean) => day.filter(f).reduce((n, r) => n + (r.hits ?? 1), 0);
  const counts = {
    security: sum((r) => r.kind === "security" && r.source !== "attack"),
    signIn: sum((r) => r.source === "sign-in"),
    people: sum((r) => r.kind === "error" && PEOPLE_SOURCES.includes(r.source)),
    errors: sum((r) => r.kind === "error" && !PEOPLE_SOURCES.includes(r.source)),
  };
  const worst = services.some((s) => s.status === "down") ? "down" : services.some((s) => s.status !== "up") ? "degraded" : services.length ? "up" : "unknown";
  const lastCheck = services.reduce<string | null>((a, s) => (!a || s.checked_at > a ? s.checked_at : a), null);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-black text-ink">
            <Activity className="h-6 w-6 text-purple" /> Platform logs
          </h1>
          <p className="mt-1 max-w-prose text-sm text-muted">
            Whether the services the Hub depends on are working, attacks spotted in the last day, and
            everything logged underneath. Checks run every 10 minutes from outside the site; outages
            and attacks also reach you as notifications.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <EmailDigestButton />
          <RunChecksButton />
        </div>
      </div>

      {/* Overall */}
      <OverallBanner status={worst} lastCheck={lastCheck} />

      {/* Attacks */}
      {attacks.length > 0 && (
        <section aria-label="Attacks" className="space-y-2">
          {attacks.map((a) => (
            <div key={a.id} className="flex flex-wrap items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-rose-900">{a.message}</p>
                {typeof a.detail?.advice === "string" && <p className="mt-1 text-xs text-rose-800">{a.detail.advice}</p>}
                <p className="mt-1 text-xs text-rose-700">Started {timeAgo(a.first_seen_at)} · last seen {timeAgo(a.last_seen_at)}</p>
              </div>
              <ResolveButton id={a.id} />
            </div>
          ))}
        </section>
      )}

      {/* Services */}
      <section aria-label="Services">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-muted">Services</h2>
        {services.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-line bg-surface p-6 text-sm text-muted">
            No checks have run yet. Press <span className="font-semibold">Run checks now</span>.
          </p>
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {services.map((s) => {
              const meta = STATUS[(s.status as keyof typeof STATUS) ?? "unknown"] ?? STATUS.unknown;
              const Icon = meta.icon;
              return (
                <li key={s.service} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-ink">{s.label}</p>
                    <Pill tone={meta.tone}><Icon className="h-3 w-3" /> {meta.label}</Pill>
                  </div>
                  {s.message && <p className="mt-1.5 line-clamp-2 text-xs text-muted">{s.message}</p>}
                  <p className="mt-2 text-[11px] text-muted">
                    {s.latency_ms != null ? `${s.latency_ms} ms · ` : ""}checked {timeAgo(s.checked_at)} · {meta.label.toLowerCase()} since {timeAgo(s.since)}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Last 24 hours */}
      <section aria-label="Last 24 hours" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={ShieldAlert} label="Security events" value={counts.security} />
        <Stat icon={KeyRound} label="Failed sign-ins" value={counts.signIn} />
        <Stat icon={CircleSlash} label="Errors people saw" value={counts.people} />
        <Stat icon={Bug} label="Server errors" value={counts.errors} />
      </section>

      {/* Events */}
      <section aria-label="Event log" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-xl border border-line bg-paper p-1">
            {FILTERS.map((f) => (
              <Link key={f.id} href={`/hub/logs?show=${f.id}${showResolved ? "&resolved=1" : ""}`} scroll={false}
                className={cn("rounded-lg px-3 py-1.5 text-xs font-bold", filter === f.id ? "bg-purple text-white" : "text-ink/70 hover:bg-purple-050")}>
                {f.label}
              </Link>
            ))}
          </div>
          <Link href={`/hub/logs?show=${filter}${showResolved ? "" : "&resolved=1"}`} scroll={false} className="text-xs font-semibold text-purple hover:underline">
            {showResolved ? "Hide resolved" : "Show resolved"}
          </Link>
        </div>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <CheckCircle2 className="mx-auto h-7 w-7 text-emerald-600" />
            <p className="mt-2 text-sm font-semibold text-ink">Nothing to look at</p>
          </div>
        ) : (
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {list.map((e) => (
              <li key={e.id} className={cn("flex items-start gap-3 p-3.5", e.resolved_at && "opacity-60")}>
                <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", SEVERITY_DOT[e.severity] ?? "bg-slate-400")} title={e.severity} />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm text-ink">{e.message}</p>
                  <p className="mt-0.5 flex flex-wrap gap-x-2 text-[11px] text-muted">
                    <span className="font-semibold uppercase tracking-wide">{e.kind}</span>
                    <span>{SOURCE_LABEL[e.source] ?? e.source}</span>
                    {e.hits > 1 && <span className="font-semibold text-ink/80">{e.hits}×</span>}
                    {e.ip_prefix && <span>from {e.ip_prefix}</span>}
                    {typeof e.detail?.path === "string" && <span className="break-all">{e.detail.path}</span>}
                    {typeof e.detail?.account === "string" && (
                      <Link href={`/hub/members/${e.detail.account}`} className="font-semibold text-purple hover:underline">last seen by a signed-in member</Link>
                    )}
                    <span>{e.hits > 1 ? `${timeAgo(e.first_seen_at)} to ${timeAgo(e.last_seen_at)}` : timeAgo(e.last_seen_at)}</span>
                    {e.resolved_at && <span>resolved {timeAgo(e.resolved_at)}</span>}
                  </p>
                </div>
                {!e.resolved_at && e.severity !== "info" && <ResolveButton id={e.id} />}
              </li>
            ))}
          </ul>
        )}
      </section>

      <details className="rounded-2xl border border-line bg-surface p-4 text-sm text-muted">
        <summary className="cursor-pointer font-semibold text-ink">What is watched, and when you are alerted</summary>
        <ul className="mt-3 list-disc space-y-1.5 pl-5">
          <li>Every 10 minutes a check from outside the site (GitHub) tests the database, sign-in, file storage, email and the report encryption keys. If the site does not answer at all, GitHub opens an &quot;outage&quot; issue and emails the repository&apos;s watchers.</li>
          <li>A service going down or coming back is logged and sent to every Hub super administrator as a notification and a push; a critical one (sign-in, database, encryption keys) also by email.</li>
          <li>Security signals: failed sign-ins, requests turned away by the rate limits, scanners probing for WordPress, PHP or leaked config files, and scripts the browser blocked. Addresses are kept as a network prefix only.</li>
          <li>An attack is raised when, within 15 minutes: {RULES.map((r) => `${r.title.toLowerCase()} (${r.hits}+ events${r.addresses ? ` or ${r.addresses}+ addresses` : ""})`).join("; ")}.</li>
          <li>Every error a person meets in the browser is logged: error toasts, error messages that appear on the page after they do something, crashed pages and uncaught browser errors. Email addresses and phone numbers are taken out of the message first.</li>
          <li>Every morning at 08:00 (Nairobi) a report of the last 24 hours is emailed to tech@whrdhub.org (or LOG_DIGEST_EMAILS) with a PDF copy attached. &quot;Email today&apos;s report&quot; sends it now.</li>
          <li>Errors are grouped by page and message, with a count of how often they happened. Events are kept for 90 days.</li>
        </ul>
      </details>
    </div>
  );
}

function OverallBanner({ status, lastCheck }: { status: keyof typeof STATUS; lastCheck: string | null }) {
  const meta = STATUS[status];
  const Icon = meta.icon;
  const cls = { up: "border-emerald-200 bg-emerald-50 text-emerald-900", degraded: "border-amber-200 bg-amber-50 text-amber-900", down: "border-rose-200 bg-rose-50 text-rose-900", unknown: "border-line bg-surface text-ink" }[status];
  const text = { up: "Everything is working.", degraded: "Working, but something needs attention.", down: "Something people rely on is down.", unknown: "Not checked yet." }[status];
  return (
    <div className={cn("flex items-center gap-3 rounded-2xl border px-4 py-3", cls)}>
      <Icon className="h-5 w-5 shrink-0" />
      <p className="text-sm font-bold">{text}</p>
      {lastCheck && <p className="ml-auto text-xs opacity-80">Last check {timeAgo(lastCheck)}</p>}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <Icon className="h-4 w-4 text-purple" />
      <p className="mt-2 text-2xl font-black text-ink">{value.toLocaleString("en-KE")}</p>
      <p className="text-xs text-muted">{label} · 24 h</p>
    </div>
  );
}

function SetupNeeded({ message }: { message: string }) {
  return (
    <div className="space-y-4">
      <h1 className="flex items-center gap-2 text-2xl font-black text-ink"><Activity className="h-6 w-6 text-purple" /> Platform logs</h1>
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-900">
        <p className="font-bold">The logs tables are not in the database yet.</p>
        <p className="mt-1">Run <code className="rounded bg-white/70 px-1">supabase/026_platform_logs.sql</code> on the database, then refresh the Data API&apos;s schema (<code className="rounded bg-white/70 px-1">neon data-api refresh-schema</code>).</p>
        <p className="mt-2 text-xs opacity-80">{message}</p>
      </div>
    </div>
  );
}
