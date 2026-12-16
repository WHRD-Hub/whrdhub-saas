"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useMessages } from "@/lib/i18n/messages";
import { authMessages } from "@/lib/i18n/messages/auth";
import { createClient } from "@/lib/supabase/client";

function GoogleG({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z" />
    </svg>
  );
}

export function GoogleButton({ next, label }: { next?: string; label?: string }) {
  const fallback = useMessages(authMessages).common.google;
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback${next ? `?next=${encodeURIComponent(next)}` : ""}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo },
    });
    if (error) setLoading(false);
  };

  return (
    <button
      onClick={signIn}
      disabled={loading}
      className="w-full inline-flex items-center justify-center gap-2.5 rounded-xl border border-line bg-surface px-4 h-12 text-sm font-bold text-ink hover:bg-paper transition-colors disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-purple/30"
    >
      {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <GoogleG className="w-5 h-5" />}
      {label ?? fallback}
    </button>
  );
}
