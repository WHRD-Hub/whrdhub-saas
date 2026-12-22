-- Which browser and address a sign-in really came from, for the "Signed-in devices" list.
-- Idempotent; safe to run again. Server only: nobody reads or writes this from the browser.
--
-- People sign in through a server action, so the sign-in service (Neon Auth) records the server
-- itself as the device: user agent "node" and the server's own address. Everyone's list then
-- read "Unrecognised device" (found by the end-to-end checks, 30 Nov 2026). The app writes the
-- visitor's own browser and address here at sign-in, keyed by a SHA-256 of the session token
-- (never the token itself), and the device list prefers it.

create table if not exists public.session_devices (
  token_hash  text primary key check (char_length(token_hash) = 64),
  user_id     uuid not null,
  user_agent  text check (char_length(user_agent) <= 400),
  ip          text check (char_length(ip) <= 64),
  created_at  timestamptz not null default now()
);
create index if not exists session_devices_user_idx on public.session_devices (user_id);
create index if not exists session_devices_created_idx on public.session_devices (created_at);

alter table public.session_devices enable row level security;  -- no policies for people
revoke all on public.session_devices from anon, authenticated;

do $do$
begin
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    grant select, insert, update, delete on public.session_devices to service_role;
  end if;
  -- On Neon the server arrives as its own signed-in account (supabase/neon/04_service_and_accounts.sql).
  if exists (select 1 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
             where n.nspname = 'legacy_auth' and p.proname = 'is_service') then
    execute 'drop policy if exists server_account_all on public.session_devices';
    execute 'create policy server_account_all on public.session_devices for all to authenticated_legacy '
         || 'using (legacy_auth.is_service()) with check (legacy_auth.is_service())';
    execute 'grant select, insert, update, delete on public.session_devices to authenticated_legacy';
  end if;
end $do$;
