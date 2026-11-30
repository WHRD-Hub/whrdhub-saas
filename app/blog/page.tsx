import Link from "next/link";
import { BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { createClient } from "@/lib/supabase/server";
import { timeAgo } from "@/lib/utils";
import { pageMeta } from "@/lib/seo";
import { getMessages } from "@/lib/i18n/server";
import { libraryMessages } from "@/lib/i18n/messages/library";
import { CoverImage } from "@/components/cover-image";

export const metadata = pageMeta({
  title: "Stories",
  description: "Stories, updates, and record keeping from women human rights defenders across Kenya.",
  path: "/blog",
});

export default async function BlogIndex() {
  const { blog: m } = await getMessages(libraryMessages);
  const supabase = await createClient();
  const { data: blogs } = await supabase
    .from("blogs")
    .select("id, title, slug, excerpt, cover_image_url, is_hub, published_at, created_at, county_networks(name)")
    .eq("status", "approved")
    .order("published_at", { ascending: false });

  const list = blogs ?? [];

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <header className="mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-magenta flex items-center gap-1.5">
            <BookOpen className="w-4 h-4" /> {m.eyebrow}
          </p>
          <h1 className="mt-2 text-3xl font-black text-ink">{m.title}</h1>
          <p className="mt-2 text-muted max-w-2xl">
            {m.intro}
          </p>
        </header>

        {list.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center text-muted">
            {m.empty}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-5">
            {list.map((b) => {
              const county = Array.isArray(b.county_networks)
                ? b.county_networks[0]?.name
                : (b.county_networks as { name: string } | null)?.name;
              return (
                <Link
                  key={b.id}
                  href={`/blog/${b.slug}`}
                  className="group rounded-2xl border border-line bg-surface overflow-hidden hover:shadow-md transition-shadow"
                >
                  {b.cover_image_url ? (
                    <div className="relative h-40 w-full">
                      <CoverImage fill src={b.cover_image_url} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
                    </div>
                  ) : (
                    <div className="h-40 w-full brand-wash" />
                  )}
                  <div className="p-5">
                    <div className="flex items-center gap-2 text-xs text-muted">
                      {b.is_hub && <span className="font-semibold text-purple">WHRD Hub</span>}
                      {county && <span>{county}</span>}
                      <span>{timeAgo(b.published_at ?? b.created_at)}</span>
                    </div>
                    <h2 className="mt-1.5 font-bold text-ink leading-snug group-hover:text-purple transition-colors">
                      {b.title}
                    </h2>
                    {b.excerpt && <p className="mt-1.5 text-sm text-muted line-clamp-3">{b.excerpt}</p>}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
