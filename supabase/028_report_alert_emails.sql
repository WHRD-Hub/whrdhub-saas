-- Whether a staff account gets urgent-report alerts by email. Idempotent; safe to run again.
--
-- Urgent reports email every Hub admin and reporting admin (lib/alerts.ts). Some admins keep
-- the role but do not want those emails (asked for 22 Dec 2026). With this off they still get
-- the in-app notification and the push to their devices; only the email stops.
-- Platform outage alerts (lib/monitoring/alert.ts) are not affected.

alter table public.profiles add column if not exists report_alert_emails boolean not null default true;
