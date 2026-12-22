"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, ShieldCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useMessages } from "@/lib/i18n/messages";
import { authMessages } from "@/lib/i18n/messages/auth";
import { Input, Label } from "@/components/ui/field";
import { updatePassword, type AuthState } from "@/app/actions/auth";

/**
 * Where a recovery link lands.
 *
 * Reaching this page means /auth/confirm has already exchanged the token for a
 * session, so there is nothing secret in the URL by the time anyone sees it —
 * which matters, because URLs end up in browser history, in screenshots and in
 * whatever app the link was opened from.
 *
 * Whether that session actually exists is decided in the action, on the
 * server. A page that decided it in the browser would be telling the visitor
 * what to think about their own credentials.
 */
export default function ResetPasswordPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(updatePassword, {});

  const { reset: t, common: c } = useMessages(authMessages);
  return (
    <AuthShell
      heading={t.heading}
      sub={t.sub}
      footer={
        <>
          {t.changedMind}{" "}
          <Link href="/login" className="font-bold text-purple-700">
            {c.backToLogin}
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="code">{t.code}</Label>
          <Input
            id="code"
            name="code"
            type="text"
            required
            inputMode="numeric"
            pattern="[0-9 ]*"
            maxLength={7}
            autoComplete="one-time-code"
            placeholder={t.codePlaceholder}
          />
        </div>
        <div>
          <Label htmlFor="password">{t.newPassword}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder={c.passwordPlaceholder}
          />
        </div>
        <div>
          <Label htmlFor="confirm">{t.confirm}</Label>
          <Input
            id="confirm"
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            placeholder={t.confirmPlaceholder}
          />
        </div>

        {state?.error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600"
          >
            {state.error}{" "}
            {state.expired && (
              <Link href="/forgot-password" className="font-bold underline">
                {t.requestNew}
              </Link>
            )}
          </p>
        )}

        <div className="flex items-start gap-2.5 rounded-xl border border-line bg-paper px-3 py-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-purple" />
          <p className="text-xs leading-relaxed text-muted">
            {t.signsOut}
          </p>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-purple text-sm font-bold text-white transition-colors hover:bg-purple-600 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : t.save}
        </button>
      </form>
    </AuthShell>
  );
}
