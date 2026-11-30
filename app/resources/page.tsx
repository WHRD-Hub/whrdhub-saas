import { Download, FileText, Mail } from "lucide-react";
import { PageShell } from "@/components/page-hero";
import { pageMeta } from "@/lib/seo";
import { getPublishedResources, getPublishedNewsletters} from "@/lib/resources";
import { resourceDate } from "@/lib/resource-types";
import { hubFile } from "@/lib/file-url";
import { getMessages, getServerLanguage } from "@/lib/i18n/server";
import { libraryMessages } from "@/lib/i18n/messages/library";
import { LOCALE } from "@/lib/i18n/locale";
import { CoverImage } from "@/components/cover-image";

export const metadata = pageMeta({
  title: "Resources & Downloads",
  description:
    "Reports, research, guides, and photo books from the Women Human Rights Defenders Hub.",
  path: "/resources",
});

// Admins add and edit these from /hub/resources, so keep the page fresh.
export const revalidate = 60;

export default async function ResourcesPage() {
  const [lang, { resources: m, kind }] = await Promise.all([getServerLanguage(), getMessages(libraryMessages)]);
  const [items, newsletters] = await Promise.all([getPublishedResources(), getPublishedNewsletters()]);
  const latest = newsletters[0];

  return (
    <PageShell
      eyebrow={m.header.eyebrow}
      title={m.header.title}
      accent="purple"
      intro={m.header.intro}
    >
      {items.length === 0 ? (
        <div className="rounded-2xl border border-line bg-surface p-10 text-center">
          <FileText className="w-8 h-8 mx-auto text-purple" />
          <p className="mt-3 font-bold text-ink">{m.emptyTitle}</p>
          <p className="text-sm text-muted mt-1">{m.emptyText}</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {items.map((r) => (
            <a
              key={r.id}
              href={hubFile(r.file_url)}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl border border-line bg-surface overflow-hidden hover:shadow-md transition-shadow flex flex-col"
            >
              <div className="relative aspect-[3/4] bg-paper overflow-hidden grid place-items-center">
                {r.cover_image_url ? (
                  <CoverImage
                    fill
                    src={r.cover_image_url}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <FileText className="w-10 h-10 text-muted" />
                )}
              </div>
              <div className="p-4 flex flex-col flex-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-cyan-700">{kind[r.kind] ?? r.kind}</span>
                <h2 className="mt-1 font-bold text-ink text-sm leading-snug">{r.title}</h2>
                {r.description && <p className="mt-1.5 text-xs text-muted line-clamp-3">{r.description}</p>}
                {resourceDate(r, LOCALE[lang]) && <p className="mt-1.5 text-xs text-muted">{resourceDate(r, LOCALE[lang])}</p>}
                <span className="mt-auto pt-3 inline-flex items-center gap-1.5 text-xs font-bold text-purple">
                  <Download className="w-3.5 h-3.5" /> {m.downloadPdf}
                </span>
              </div>
            </a>
          ))}
        </div>
      )}

      {/* Newsletter highlight */}
      {latest && (
        <div className="mt-14 rounded-3xl border border-line bg-surface overflow-hidden grid sm:grid-cols-[200px_1fr]">
          <div className="relative min-h-52 bg-paper grid place-items-center">
            {latest.cover_image_url ? (
              <CoverImage fill src={latest.cover_image_url} sizes="(min-width: 640px) 200px, 100vw" className="object-cover" />
            ) : (
              <Mail className="w-8 h-8 text-muted" />
            )}
          </div>
          <div className="p-8 flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-wider text-magenta">{m.newsletter}</p>
            <h2 className="mt-2 text-2xl font-black text-ink">{latest.title}</h2>
            <p className="mt-1 text-muted">
              {latest.description ||
                m.latestFallback}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={hubFile(latest.file_url)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl bg-purple text-white px-5 py-3 text-sm font-bold hover:bg-purple-600"
              >
                <Download className="w-4 h-4" /> {m.readNewsletter}
              </a>
              {newsletters.length > 1 && (
                <a href="/newsletter" className="text-sm font-bold text-purple">
                  {m.allEditions}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </PageShell>
  );
}
