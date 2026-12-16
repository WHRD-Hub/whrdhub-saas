import { PDFDocument, StandardFonts, rgb, type PDFFont, type PDFPage } from "pdf-lib";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendMail } from "@/lib/email/send";

/**
 * The daily platform logs report: what happened in the last 24 hours, sent by email to
 * LOG_DIGEST_EMAILS (default tech@whrdhub.org) with the same report attached as a PDF.
 * Run by /api/cron/logs-digest every morning, or from /hub/logs with "Email today's report".
 */

const TZ = "Africa/Nairobi";
const SOURCE_LABEL: Record<string, string> = {
  toast: "Error toast", shown: "Error on the page", browser: "Browser error", crash: "Page crashed",
  "sign-in": "Failed sign-in", "rate-limit": "Turned away by a rate limit", "report-limit": "Report limit reached",
  scanner: "Scanner probe", csp: "Blocked script", attack: "Attack", render: "Server error (page)",
  route: "Server error (API)", action: "Server error (action)", proxy: "Server error (proxy)",
};
const PEOPLE = new Set(["toast", "shown", "browser", "crash"]);

interface EventRow {
  id: number; kind: string; severity: string; source: string; message: string; hits: number;
  ip_prefix: string | null; first_seen_at: string; last_seen_at: string; resolved_at: string | null;
  detail: Record<string, unknown>;
}
interface ServiceRow { label: string; status: string; message: string | null; since: string; checked_at: string }

export interface Digest {
  from: Date;
  to: Date;
  overall: "up" | "degraded" | "down" | "unknown";
  services: ServiceRow[];
  outages: EventRow[];
  attacks: EventRow[];
  counts: { label: string; value: number }[];
  top: EventRow[];
  openCritical: number;
}

const when = (iso: string | Date) =>
  new Date(iso).toLocaleString("en-GB", { timeZone: TZ, day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const label = (source: string) => SOURCE_LABEL[source] ?? source;

export async function buildDigest(now = new Date()): Promise<Digest> {
  const from = new Date(now.getTime() - 24 * 3600_000);
  const db = createAdminClient();
  const [{ data: services }, { data: events }, { count: openCritical }] = await Promise.all([
    db.from("platform_service_status").select("label, status, message, since, checked_at").order("service"),
    db.from("platform_events")
      .select("id, kind, severity, source, message, hits, ip_prefix, first_seen_at, last_seen_at, resolved_at, detail")
      .gte("last_seen_at", from.toISOString())
      .order("last_seen_at", { ascending: false })
      .limit(2000),
    db.from("platform_events").select("id", { count: "exact", head: true }).eq("severity", "critical").is("resolved_at", null),
  ]);

  const rows = (events ?? []) as EventRow[];
  const svc = (services ?? []) as ServiceRow[];
  const sum = (f: (r: EventRow) => boolean) => rows.filter(f).reduce((n, r) => n + (r.hits ?? 1), 0);

  return {
    from,
    to: now,
    overall: svc.some((s) => s.status === "down") ? "down" : svc.some((s) => s.status !== "up") ? "degraded" : svc.length ? "up" : "unknown",
    services: svc,
    outages: rows.filter((r) => r.kind === "health" && r.severity !== "info"),
    attacks: rows.filter((r) => r.source === "attack"),
    counts: [
      { label: "Errors people saw", value: sum((r) => r.kind === "error" && PEOPLE.has(r.source)) },
      { label: "Server errors", value: sum((r) => r.kind === "error" && !PEOPLE.has(r.source)) },
      { label: "Failed sign-ins", value: sum((r) => r.source === "sign-in") },
      { label: "Turned away by rate limits", value: sum((r) => r.source === "rate-limit" || r.source === "report-limit") },
      { label: "Scanner probes", value: sum((r) => r.source === "scanner") },
      { label: "Blocked scripts", value: sum((r) => r.source === "csp") },
      { label: "Outages and recoveries", value: rows.filter((r) => r.kind === "health").length },
      { label: "Attacks detected", value: rows.filter((r) => r.source === "attack").length },
    ],
    top: [...rows].filter((r) => r.source !== "attack" && r.kind !== "health").sort((a, b) => b.hits - a.hits).slice(0, 25),
    openCritical: openCritical ?? 0,
  };
}

const HEADLINE = {
  up: "Everything is working.",
  degraded: "Working, but something needs attention.",
  down: "Something people rely on is down.",
  unknown: "No health checks have been recorded.",
};

/* ─────────────────────────── PDF ─────────────────────────── */

/** The standard PDF fonts only cover Western European characters; anything else becomes "?". */
const safe = (s: string) => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, "-").replace(/[^\x20-\x7E\xA0-\xFF]/g, "?");

export async function digestPdf(d: Digest): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`WHRD Hub platform logs, ${when(d.to)}`);
  pdf.setAuthor("WHRD Hub");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const W = 595, H = 842, M = 48;
  const ink = rgb(0.11, 0.08, 0.19), muted = rgb(0.42, 0.39, 0.5), purple = rgb(0.45, 0.31, 0.62);
  let page: PDFPage = pdf.addPage([W, H]);
  let y = H - M;

  const newPage = () => { page = pdf.addPage([W, H]); y = H - M; };
  const need = (h: number) => { if (y - h < M) newPage(); };
  const wrap = (text: string, f: PDFFont, size: number, width: number) => {
    const words = safe(text).split(/\s+/);
    const lines: string[] = [];
    let line = "";
    for (const w of words) {
      const next = line ? `${line} ${w}` : w;
      if (f.widthOfTextAtSize(next, size) > width && line) { lines.push(line); line = w; } else line = next;
    }
    if (line) lines.push(line);
    return lines;
  };
  const text = (t: string, opts: { size?: number; f?: PDFFont; color?: ReturnType<typeof rgb>; x?: number; width?: number; gap?: number } = {}) => {
    const size = opts.size ?? 10, f = opts.f ?? font, x = opts.x ?? M, width = opts.width ?? W - M - x;
    for (const l of wrap(t, f, size, width)) {
      need(size + 4);
      page.drawText(l, { x, y: y - size, size, font: f, color: opts.color ?? ink });
      y -= size + 4;
    }
    y -= opts.gap ?? 0;
  };
  const heading = (t: string) => { y -= 10; need(30); text(t, { size: 13, f: bold, color: purple, gap: 4 }); };

  text("WHRD Hub - platform logs", { size: 20, f: bold, gap: 2 });
  text(`${when(d.from)} to ${when(d.to)} (Nairobi time)`, { size: 10, color: muted, gap: 10 });
  text(HEADLINE[d.overall], { size: 13, f: bold, gap: 2 });
  if (d.openCritical) text(`${d.openCritical} critical event${d.openCritical === 1 ? "" : "s"} not yet resolved.`, { color: rgb(0.75, 0.1, 0.2) });

  heading("Services now");
  for (const s of d.services) {
    text(`${s.label}: ${s.status.toUpperCase()} since ${when(s.since)}`, { f: bold, size: 10 });
    if (s.message) text(s.message, { size: 9, color: muted, x: M + 12, gap: 2 });
  }
  if (!d.services.length) text("No checks recorded.", { color: muted });

  heading("Last 24 hours");
  for (const c of d.counts) {
    need(14);
    page.drawText(safe(c.label), { x: M, y: y - 10, size: 10, font, color: ink });
    page.drawText(String(c.value), { x: W - M - bold.widthOfTextAtSize(String(c.value), 10), y: y - 10, size: 10, font: bold, color: ink });
    y -= 15;
  }

  if (d.attacks.length) {
    heading("Attacks detected");
    for (const a of d.attacks) {
      text(a.message, { f: bold });
      if (typeof a.detail?.advice === "string") text(a.detail.advice, { size: 9, color: muted, x: M + 12 });
      text(`From ${when(a.first_seen_at)} to ${when(a.last_seen_at)}${a.resolved_at ? ", resolved" : ""}`, { size: 9, color: muted, x: M + 12, gap: 4 });
    }
  }

  if (d.outages.length) {
    heading("Outages");
    for (const o of d.outages) text(`${when(o.last_seen_at)}  ${o.message}`, { size: 9, gap: 2 });
  }

  heading("Most frequent events");
  if (!d.top.length) text("Nothing was logged.", { color: muted });
  for (const e of d.top) {
    text(`${e.hits}x  ${label(e.source)}`, { f: bold, size: 9 });
    text(e.message, { size: 9, x: M + 12 });
    text(`${when(e.first_seen_at)} to ${when(e.last_seen_at)}${e.ip_prefix ? ` - from ${e.ip_prefix}` : ""}${e.resolved_at ? " - resolved" : ""}`, { size: 8, color: muted, x: M + 12, gap: 4 });
  }

  const pages = pdf.getPages();
  pages.forEach((p, i) => p.drawText(`WHRD Hub platform logs - page ${i + 1} of ${pages.length}`, { x: M, y: 24, size: 8, font, color: muted }));
  return pdf.save();
}

/* ─────────────────────────── Email ─────────────────────────── */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function digestHtml(d: Digest, link: string): string {
  const colour = { up: "#047857", degraded: "#b45309", down: "#be123c", unknown: "#475569" }[d.overall];
  const row = (a: string, b: string) => `<tr><td style="padding:4px 12px 4px 0;color:#1d1530">${a}</td><td style="padding:4px 0;font-weight:700;text-align:right">${b}</td></tr>`;
  return `<div style="font-family:system-ui,Segoe UI,Arial,sans-serif;color:#1d1530;max-width:640px">
<h2 style="margin:0 0 4px">WHRD Hub platform logs</h2>
<p style="margin:0 0 12px;color:#6b6480">${esc(when(d.from))} to ${esc(when(d.to))} (Nairobi time). The full report is attached as a PDF.</p>
<p style="font-weight:700;color:${colour}">${HEADLINE[d.overall]}${d.openCritical ? ` ${d.openCritical} critical event(s) not yet resolved.` : ""}</p>
<h3>Services now</h3><table>${d.services.map((s) => row(esc(s.label), esc(s.status))).join("") || row("No checks recorded", "")}</table>
<h3>Last 24 hours</h3><table>${d.counts.map((c) => row(esc(c.label), String(c.value))).join("")}</table>
${d.attacks.length ? `<h3 style="color:#be123c">Attacks detected</h3><ul>${d.attacks.map((a) => `<li>${esc(a.message)}</li>`).join("")}</ul>` : ""}
${d.top.length ? `<h3>Most frequent</h3><ul>${d.top.slice(0, 10).map((e) => `<li><b>${e.hits}×</b> ${esc(label(e.source))}: ${esc(e.message)}</li>`).join("")}</ul>` : ""}
<p><a href="${link}">Open the platform logs</a></p></div>`;
}

function digestText(d: Digest, link: string): string {
  return [
    `WHRD Hub platform logs, ${when(d.from)} to ${when(d.to)} (Nairobi time)`,
    HEADLINE[d.overall],
    "",
    "Services now:",
    ...d.services.map((s) => `  ${s.label}: ${s.status}`),
    "",
    "Last 24 hours:",
    ...d.counts.map((c) => `  ${c.label}: ${c.value}`),
    ...(d.attacks.length ? ["", "Attacks detected:", ...d.attacks.map((a) => `  ${a.message}`)] : []),
    "",
    `The full report is attached as a PDF. Platform logs: ${link}`,
  ].join("\n");
}

/** Build the report and email it, with the PDF, to every address in LOG_DIGEST_EMAILS. */
export async function sendDigest(): Promise<{ sent: string[]; failed: string[]; overall: string }> {
  const d = await buildDigest();
  const pdf = await digestPdf(d);
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.whrdhub.org").replace(/\/$/, "");
  const link = `${site}/hub/logs`;
  const to = (process.env.LOG_DIGEST_EMAILS || "tech@whrdhub.org").split(",").map((e) => e.trim()).filter(Boolean);
  const day = d.to.toLocaleDateString("en-CA", { timeZone: TZ });
  const subject = `[WHRD Hub] Platform logs ${day}: ${HEADLINE[d.overall].replace(/\.$/, "")}${d.attacks.length ? `, ${d.attacks.length} attack(s)` : ""}`;
  const sent: string[] = [], failed: string[] = [];
  for (const email of to) {
    const res = await sendMail({
      to: email,
      subject,
      html: digestHtml(d, link),
      text: digestText(d, link),
      attachments: [{ filename: `whrdhub-platform-logs-${day}.pdf`, content: pdf, type: "application/pdf" }],
    });
    (res.ok ? sent : failed).push(email);
  }
  return { sent, failed, overall: d.overall };
}
