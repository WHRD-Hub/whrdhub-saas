import Link from "next/link";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { EditableText } from "@/components/site-edit/editable-text";
import { EditableDocument } from "@/components/site-edit/editable-document";
import { getMessages } from "@/lib/i18n/server";
import { legalMessages } from "@/lib/i18n/messages/legal";

export const LEGAL_LAST_UPDATED = "24 August 2026";

export type LegalDoc = "privacy" | "terms" | "data";

/**
 * Shared shell + typography for the public legal pages.
 *
 * Everything on them can be changed by a Hub super administrator in edit mode: the title,
 * introduction and date in place, and the policy itself as a whole document (EditableDocument),
 * per language. `children` is the policy as written in the code, shown until a version is saved.
 */
export async function LegalPage({ doc, children }: { doc: LegalDoc; children: React.ReactNode }) {
  const m = await getMessages(legalMessages);
  const page = m[doc];
  return (
    <div className="min-h-screen">
      <SiteHeader />

      <section className="brand-wash border-b border-line">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
          <EditableText as="p" id={`legal.${doc}.eyebrow`} className="text-xs font-bold uppercase tracking-wider text-purple">{page.eyebrow}</EditableText>
          <EditableText as="h1" id={`legal.${doc}.title`} className="mt-3 text-4xl font-black text-ink leading-tight">{page.title}</EditableText>
          <EditableText as="p" id={`legal.${doc}.intro`} multiline className="mt-4 text-muted leading-relaxed">{page.intro}</EditableText>
          <p className="mt-4 text-sm text-muted">
            {m.lastUpdated} <EditableText id={`legal.${doc}.updated`}>{LEGAL_LAST_UPDATED}</EditableText>
          </p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
        <EditableDocument id={`legal.${doc}.body`}>{children}</EditableDocument>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-2xl border border-line bg-surface p-6 text-sm text-muted">
          {m.questions}{" "}
          <a href="mailto:info@whrdhub.org" className="text-purple-700 font-semibold hover:underline">
            info@whrdhub.org
          </a>{" "}
          {m.orVisit} <Link href="/contact" className="text-purple-700 font-semibold hover:underline">{m.contactPage}</Link>.
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

export function LegalSection({ id, heading, children }: { id: string; heading: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 mt-10 first:mt-0">
      <h2 className="text-xl font-black text-ink">{heading}</h2>
      <div className="mt-3 space-y-3 text-muted leading-relaxed">{children}</div>
    </section>
  );
}
