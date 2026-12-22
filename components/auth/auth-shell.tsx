"use client";

import Link from "next/link";
import { useMessages } from "@/lib/i18n/messages";
import { authMessages } from "@/lib/i18n/messages/auth";
import { LangSwitcher } from "@/components/reporting/lang-switcher";
import { ArrowLeft, ShieldCheck } from "lucide-react";

const LOGO = "/main-logo.png";
const SIDE_IMG = "https://whrdhub.org/wp-content/uploads/2025/03/IMG_0764-scaled.jpg";

/**
 * Split-screen auth layout: a branded image panel on the left (desktop) and the
 * form on the right. On mobile the panel collapses to a compact brand header so
 * the form gets the full screen.
 */
export function AuthShell({
  heading,
  sub,
  children,
  footer,
}: {
  heading: string;
  sub: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  const m = useMessages(authMessages).shell;
  return (
    <div className="relative min-h-screen lg:grid lg:grid-cols-2">
      <div className="absolute end-4 top-4 z-10">
        <LangSwitcher />
      </div>
      {/* Branded panel — desktop */}
      <div className="relative hidden lg:flex flex-col justify-between overflow-hidden p-12 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={SIDE_IMG} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-br from-purple/95 via-purple/85 to-magenta/70" />
        <Link href="/" className="relative inline-flex bg-white rounded-2xl px-4 py-2.5 shadow-sm w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={LOGO} alt="WHRD Hub" className="h-9 w-auto" />
        </Link>
        <div className="relative max-w-md">
          <h2 className="text-4xl font-black leading-tight">{m.headline}</h2>
          <p className="mt-4 text-white/85 text-lg leading-relaxed">
            {m.intro}
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/15 border border-white/20 px-4 py-2 text-sm font-semibold">
            <ShieldCheck className="w-4 h-4" /> {m.oneAccount}
          </div>
        </div>
        <p className="relative text-xs text-white/70">{m.rights(new Date().getFullYear())}</p>
      </div>

      {/* Form panel */}
      <div className="flex items-center justify-center px-5 sm:px-8 py-10 bg-paper lg:bg-surface min-h-screen lg:min-h-0">
        <div className="w-full max-w-sm">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-ink mb-8 lg:hidden">
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {m.back}
          </Link>

          {/* Mobile brand mark */}
          <div className="lg:hidden mb-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="WHRD Hub" className="h-10 w-auto" />
          </div>

          <h1 className="text-3xl font-black text-ink">{heading}</h1>
          <p className="mt-1.5 text-muted">{sub}</p>

          <div className="mt-7">{children}</div>

          {footer && <div className="mt-6 text-center text-sm text-muted">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
