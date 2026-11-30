"use client";

import { Suspense, useActionState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import { AuthShell } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { Input, Label } from "@/components/ui/field";
import { signIn, type AuthState } from "@/app/actions/auth";
import { safeNext } from "@/lib/safe-next";
import { useMessages } from "@/lib/i18n/messages";
import { authMessages } from "@/lib/i18n/messages/auth";


function LoginForm() {
  const params = useSearchParams();
  // Sanitised here as well as in the action. The action is the boundary that
  // actually matters; this stops a hostile `next` from reaching the markup.
  const next = safeNext(params.get("next"));

  const justReset = params.get("reset") === "1";
  const { login: t, common: c } = useMessages(authMessages);

  const [state, formAction, pending] = useActionState<AuthState, FormData>(signIn, {
    error: params.get("error") ? t.failed : undefined,
  });

  return (
    <AuthShell
      heading={t.heading}
      sub={t.sub}
      footer={
        <>
          {t.newHere}{" "}
          <Link href="/signup" className="font-bold text-purple-700">
            {t.createAccount}
          </Link>
        </>
      }
    >
      {justReset && (
        <p className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm text-emerald-800">
          {t.resetDone}
        </p>
      )}
      {!justReset && (
        <p className="mb-4 rounded-xl border border-line bg-paper px-3 py-2.5 text-xs leading-relaxed text-muted">
          {t.moved}{" "}
          <Link href="/forgot-password" className="font-semibold text-purple-700">
            {t.forgotten}
          </Link>{" "}
          {t.movedGoogle}
        </p>
      )}

      <GoogleButton next={next} />

      <div className="my-5 flex items-center gap-3">
        <span className="h-px flex-1 bg-line" />
        <span className="text-xs text-muted">{c.orWithEmail}</span>
        <span className="h-px flex-1 bg-line" />
      </div>

      {/* A server action, not an onSubmit handler. The session cookie and the
          redirect leave in the same response, so there is no moment when the
          browser has moved on and the server does not yet know who you are --
          which is what made signing in take two attempts. It also means the
          form still works if JavaScript does not. */}
      <form action={formAction} className="space-y-4">
        <input type="hidden" name="next" value={next} />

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
        <div>
          <div className="flex items-center justify-between gap-2">
            <Label htmlFor="password">{c.password}</Label>
            <Link
              href="/forgot-password"
              className="mb-1.5 text-xs font-semibold text-purple hover:underline"
            >
              {t.forgotten}
            </Link>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            placeholder={t.passwordPlaceholder}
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
          {pending ? <Loader2 className="h-5 w-5 animate-spin" /> : c.logIn}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-muted">
        {c.reportWithout}{" "}
        <Link href="/report" className="font-semibold text-purple-700">
          {c.withoutAccount}
        </Link>
        .
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginForm />
    </Suspense>
  );
}
