"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Loader2, MailCheck } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { useMessages } from "@/lib/i18n/messages";
import { authMessages } from "@/lib/i18n/messages/auth";
import { Input, Label } from "@/components/ui/field";
import { Button } from "@/components/ui/button";
import { requestPasswordReset, type AuthState } from "@/app/actions/auth";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState<AuthState, FormData>(
    requestPasswordReset,
    {},
  );
  const { forgot: t, common: c } = useMessages(authMessages);

  // The same confirmation is shown whether or not that address has an account.
  // Anything else would let anyone test which addresses are registered here.
  if (state?.checkEmail) {
    return (
      <AuthShell heading={t.checkHeading} sub={t.checkSub}>
        <div className="rounded-2xl border border-line bg-surface p-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-purple-050 text-purple">
            <MailCheck className="h-7 w-7" />
          </div>
          <p className="mt-4 text-sm text-muted">
            {t.sent}
          </p>
          <p className="mt-3 text-sm text-muted">
            {t.nothing}
          </p>
          <Button href="/reset-password" className="mt-5 w-full">
            {t.haveCode}
          </Button>
          <Button href="/login" variant="outline" className="mt-2 w-full">
            {c.backToLogin}
          </Button>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      heading={t.heading}
      sub={t.sub}
      footer={
        <>
          {t.remembered}{" "}
          <Link href="/login" className="font-bold text-purple-700">
            {c.logIn}
          </Link>
        </>
      }
    >
      <form action={formAction} className="space-y-4">
        <div>
          <Label htmlFor="email">{c.email}</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder={c.emailPlaceholder}
          />
        </div>

        {state?.error && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-600"
          >
            {state.error}
          </p>
        )}

        <button
          type="submit"
          disabled={pending}
          className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-purple text-sm font-bold text-white transition-colors hover:bg-purple-600 disabled:opacity-60"
        >
          {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : t.send}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-muted">
        {t.locked}{" "}
        <Link href="/report" className="font-semibold text-purple-700">
          {c.withoutAccount}
        </Link>
        .
      </p>
    </AuthShell>
  );
}
