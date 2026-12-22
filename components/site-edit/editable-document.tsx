"use client";

import { useRef, useState, type ReactNode } from "react";
import { FileText, Loader2, RotateCcw, Save, X } from "lucide-react";
import { toast } from "@/components/ui/toast";
import { useSiteContent } from "./site-content-provider";
import { PolicyMarkdown, domToMarkdown } from "./policy-markdown";
import { useLanguage, LANGUAGE_META } from "@/lib/i18n/context";
import { useMessages } from "@/lib/i18n/messages";
import { legalMessages } from "@/lib/i18n/messages/legal";

const MAX = 20000;

/**
 * A long document on a public page, such as a policy, that a Hub super administrator can
 * rewrite as a whole in edit mode. `children` is the page's own text, shown until someone
 * saves a version. Versions are kept per language ("<id>.<lang>"; English keeps the plain id);
 * a language with no version of its own shows the English text with a short note.
 * Saving makes a draft; the edit bar's Publish makes it live, as with every other edit.
 */
export function EditableDocument({ id, children }: { id: string; children: ReactNode }) {
  const { valueFor, editing, save, isPending } = useSiteContent();
  const { language } = useLanguage();
  const m = useMessages(legalMessages);
  const key = language === "en" ? id : `${id}.${language}`;
  const own = valueFor(key);
  const english = language === "en" ? own : valueFor(id);
  const body = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const shown = own ?? english;
  const fallback = language !== "en" && own == null;

  const startEditing = () => {
    setText(own ?? (body.current ? domToMarkdown(body.current) : ""));
    setOpen(true);
  };

  const store = async (value: string | null) => {
    setBusy(true);
    const res = await save(key, "text", value);
    setBusy(false);
    if (!res.ok) { toast.error(res.error); return; }
    toast.success(value === null ? "Put back the original text" : "Saved as a draft. Publish from the edit bar to make it live.");
    setOpen(false);
  };

  return (
    <>
      {editing && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-purple/40 bg-purple-050 px-4 py-3">
          <p className="text-sm text-ink">
            <span className="font-bold">This policy is editable.</span>{" "}
            {language === "en" ? "You are editing the English version." : `You are editing the ${LANGUAGE_META[language].label} version.`}
            {isPending(key) && <span className="ms-1 font-semibold text-magenta-700">Changed, not yet published.</span>}
          </p>
          <button type="button" onClick={startEditing} className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-purple px-3 text-xs font-bold text-white hover:bg-purple-600">
            <FileText className="h-3.5 w-3.5" /> Edit this policy
          </button>
        </div>
      )}

      {fallback && (
        <p className="mb-6 rounded-xl border border-line bg-paper px-4 py-3 text-xs text-muted">
          {m.notInYourLanguage}
        </p>
      )}

      <div ref={body} lang={fallback ? "en" : undefined} dir={fallback ? "ltr" : undefined}>
        {shown != null ? <PolicyMarkdown text={shown} /> : children}
      </div>

      {open && (
        <div className="fixed inset-0 z-[90] flex flex-col bg-paper" role="dialog" aria-modal="true" aria-label="Edit this policy">
          <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4">
            <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-wide text-muted">Editing · {LANGUAGE_META[language].label}</p>
              <p className="truncate text-sm font-bold text-ink">{id}</p>
            </div>
            <div className="flex items-center gap-2">
              {own != null && (
                <button type="button" disabled={busy} onClick={() => store(null)} className="hidden h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-ink hover:bg-purple-050 sm:inline-flex">
                  <RotateCcw className="h-4 w-4" /> Use the original
                </button>
              )}
              <button type="button" onClick={() => setOpen(false)} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-sm font-semibold text-ink hover:bg-purple-050">
                <X className="h-4 w-4" /> Cancel
              </button>
              <button type="button" disabled={busy || !text.trim() || text.length > MAX} onClick={() => store(text)} className="inline-flex h-10 items-center gap-1.5 rounded-xl bg-purple px-4 text-sm font-bold text-white hover:bg-purple-600 disabled:opacity-50">
                {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save draft
              </button>
            </div>
          </header>
          <div className="grid min-h-0 flex-1 lg:grid-cols-2">
            <div className="flex min-h-0 flex-col border-line lg:border-e">
              <p className="border-b border-line bg-surface px-4 py-2 text-xs text-muted">
                <code>## Heading</code> starts a section · a blank line starts a paragraph · <code>- item</code> for lists · <code>**bold**</code> · <code>[text](https://…)</code> for links
              </p>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                spellCheck
                dir={LANGUAGE_META[language].rtl ? "rtl" : "ltr"}
                className="min-h-0 flex-1 resize-none bg-surface p-4 font-mono text-[13px] leading-relaxed text-ink focus:outline-none"
              />
              <p className={`border-t border-line bg-surface px-4 py-1.5 text-end text-[11px] ${text.length > MAX ? "text-rose-600" : "text-muted"}`} data-no-error-log>
                {text.length.toLocaleString()} / {MAX.toLocaleString()} characters
              </p>
            </div>
            <div className="hidden min-h-0 overflow-y-auto bg-paper px-6 py-8 lg:block" dir={LANGUAGE_META[language].rtl ? "rtl" : "ltr"}>
              <p className="mb-4 text-[11px] font-bold uppercase tracking-wide text-muted">Preview</p>
              <PolicyMarkdown text={text} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
