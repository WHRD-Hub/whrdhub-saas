import Link from "next/link";
import { Mail, MapPin, ShieldAlert, Youtube } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { links } from "@/lib/site-nav";
import { HUB_CHANNEL_URL } from "@/lib/videos";
import { getMessages } from "@/lib/i18n/server";
import { pagesMessages } from "@/lib/i18n/messages/pages";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Contact Us",
  description: "Get in touch with the Women Human Rights Defenders Hub.",
  path: "/contact",
});

export default async function ContactPage() {
  const { contact: m } = await getMessages(pagesMessages);
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="brand-wash border-b border-line">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-purple">{m.eyebrow}</p>
          <h1 className="mt-3 text-4xl font-black text-ink">{m.title}</h1>
          <p className="mt-3 text-muted max-w-xl mx-auto">
            {m.intro}
          </p>
        </div>
      </section>

      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 grid sm:grid-cols-2 gap-5">
        <a href="mailto:info@whrdhub.org" className="rounded-2xl border border-line bg-surface p-6 hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-xl bg-purple-050 text-purple flex items-center justify-center"><Mail className="w-5 h-5" /></div>
          <h2 className="mt-4 font-bold text-ink">{m.email}</h2>
          <p className="text-sm text-muted mt-1">info@whrdhub.org</p>
        </a>
        <div className="rounded-2xl border border-line bg-surface p-6">
          <div className="w-11 h-11 rounded-xl bg-cyan-050 text-cyan-700 flex items-center justify-center"><MapPin className="w-5 h-5" /></div>
          <h2 className="mt-4 font-bold text-ink">{m.where}</h2>
          <p className="text-sm text-muted mt-1">{m.whereText}</p>
        </div>
        <Link href={links.reportAbuse} className="rounded-2xl border border-line bg-magenta-050 p-6 hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-xl bg-magenta text-white flex items-center justify-center"><ShieldAlert className="w-5 h-5" /></div>
          <h2 className="mt-4 font-bold text-ink">{m.report}</h2>
          <p className="text-sm text-muted mt-1">{m.reportText}</p>
        </Link>
        <a href={HUB_CHANNEL_URL} target="_blank" className="rounded-2xl border border-line bg-surface p-6 hover:shadow-md transition-shadow">
          <div className="w-11 h-11 rounded-xl bg-[#FF0000]/10 text-[#FF0000] flex items-center justify-center"><Youtube className="w-5 h-5" /></div>
          <h2 className="mt-4 font-bold text-ink">{m.watch}</h2>
          <p className="text-sm text-muted mt-1">{m.watchText}</p>
        </a>
      </section>

      <SiteFooter />
    </div>
  );
}
