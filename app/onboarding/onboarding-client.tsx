"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Check, ArrowRight, ArrowLeft, Building2, MapPin, Heart, ScrollText } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/utils";
import { FOCUS_AREAS, FEMTOR_QUALITIES } from "@/lib/data";
import { completeOnboarding } from "@/app/actions/onboarding";
import { PickWithOther } from "@/components/femtorship/pick-fields";
import { useMessages } from "@/lib/i18n/messages";
import { onboardingMessages } from "@/lib/i18n/messages/onboarding";
import { femtorshipMessages } from "@/lib/i18n/messages/femtorship";
import { MentorDocuments } from "@/components/mentorship/mentor-documents";

interface County { id: string; name: string; is_active: boolean }
interface Org { id: string; name: string; county_network_id: string | null; verification_status: string }

function MultiPills({
  options,
  value,
  onChange,
  labelFor,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  labelFor?: (o: string) => string;
}) {
  const toggle = (o: string) =>
    onChange(value.includes(o) ? value.filter((x) => x !== o) : [...value, o]);
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            type="button"
            onClick={() => toggle(o)}
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              on ? "bg-purple text-white border-purple" : "bg-surface border-line text-ink hover:bg-purple-050",
            )}
          >
            {on && <Check className="w-3.5 h-3.5" />} {labelFor ? labelFor(o) : o}
          </button>
        );
      })}
    </div>
  );
}

function YesNo({ value, onChange }: { value?: boolean; onChange: (v: boolean) => void }) {
  const f = useMessages(femtorshipMessages);
  return (
    <div className="flex gap-2">
      {[
        { l: f.yes, v: true },
        { l: f.no, v: false },
      ].map((o) => (
        <button
          key={o.l}
          type="button"
          onClick={() => onChange(o.v)}
          className={cn(
            "rounded-xl border px-5 py-2 text-sm font-semibold transition-colors",
            value === o.v ? "bg-purple text-white border-purple" : "bg-surface border-line text-ink hover:bg-purple-050",
          )}
        >
          {o.l}
        </button>
      ))}
    </div>
  );
}


export function OnboardingWizard({
  defaultName,
  counties,
  organizations,
}: {
  defaultName: string;
  counties: County[];
  organizations: Org[];
}) {
  const router = useRouter();
  const m = useMessages(onboardingMessages);
  const fm = useMessages(femtorshipMessages);
  const Q = fm.questions;
  const STEPS = m.steps;
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // step 0 — terms
  const [termsAccepted, setTermsAccepted] = useState(false);

  // step 1
  const [fullName, setFullName] = useState(defaultName);
  const [title, setTitle] = useState("");
  const [countyId, setCountyId] = useState("");

  // step 2
  // A chapter is optional: people can choose one later from "Your chapter" in the sidebar.
  const [orgMode, setOrgMode] = useState<"later" | "join" | "create">("later");
  const [orgId, setOrgId] = useState("");
  const [newOrgName, setNewOrgName] = useState("");
  const [newOrgDesc, setNewOrgDesc] = useState("");

  // step 3
  const [inLeadership, setInLeadership] = useState<boolean>();
  const [leadershipDetail, setLeadershipDetail] = useState("");
  const [hasGuide, setHasGuide] = useState<boolean>();
  const [relationship, setRelationship] = useState("");
  const [barriers, setBarriers] = useState("");
  const [wantsMentor, setWantsMentor] = useState<boolean>();
  const [qualities, setQualities] = useState<string[]>([]);
  const [guidanceAreas, setGuidanceAreas] = useState<string[]>([]);
  const [canProvide, setCanProvide] = useState<boolean>();
  const [supportOffered, setSupportOffered] = useState<string[]>([]);
  const [supportDetail, setSupportDetail] = useState("");

  const orgsInCounty = useMemo(
    () => organizations.filter((o) => !countyId || o.county_network_id === countyId),
    [organizations, countyId],
  );

  const canNext =
    step === 0
      ? termsAccepted
      : step === 1
        ? fullName.trim().length > 1
        : step === 2
          ? orgMode === "later"
            ? true
            : orgMode === "join"
              ? !!orgId
              : newOrgName.trim().length > 1
          : true;

  const submit = async () => {
    setLoading(true);
    setError(null);
    const res = await completeOnboarding({
      terms_accepted: termsAccepted,
      full_name: fullName.trim(),
      title: title.trim() || undefined,
      county_network_id: countyId || null,
      organization_id: orgMode === "join" ? orgId : undefined,
      new_org_name: orgMode === "create" ? newOrgName.trim() : undefined,
      new_org_description: orgMode === "create" ? newOrgDesc.trim() : undefined,
      in_leadership_role: inLeadership,
      leadership_detail: leadershipDetail || undefined,
      has_guide: hasGuide,
      relationship_nature: relationship || undefined,
      barriers: barriers || undefined,
      wants_mentor: wantsMentor,
      desired_qualities: qualities,
      guidance_areas: guidanceAreas,
      can_provide: canProvide,
      support_offered: supportOffered,
      support_detail: supportDetail || undefined,
    });
    if (res?.error) {
      setError(res.error);
      setLoading(false);
      return;
    }
    router.push("/dashboard");
    router.refresh();
  };

  return (
    <div className="min-h-screen brand-wash py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Stepper */}
        <div className="flex items-center gap-2 mb-6">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  "w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0",
                  i <= step ? "bg-purple text-white" : "bg-surface border border-line text-muted",
                )}
              >
                {i < step ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={cn("text-xs font-medium hidden sm:block", i <= step ? "text-ink" : "text-muted")}>{s}</span>
              {i < STEPS.length - 1 && <div className="h-px flex-1 bg-line" />}
            </div>
          ))}
        </div>

        <div className="bg-surface rounded-3xl border border-line shadow-sm p-6 sm:p-8">
          {/* STEP 0 — TERMS */}
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-ink flex items-center gap-2">
                  <ScrollText className="w-5 h-5 text-purple" /> {m.terms.title}
                </h1>
                <p className="text-sm text-muted mt-1">
                  {m.terms.intro}
                </p>
              </div>
              <div className="rounded-2xl border border-line bg-paper p-5 text-sm text-ink/80 leading-relaxed space-y-3 max-h-64 overflow-y-auto feed-scroll">
                <p className="font-semibold text-ink">{m.terms.safe}</p>
                <p>{m.terms.p1}</p>
                <p>{m.terms.p2}</p>
                <p>{m.terms.p3}</p>
                <p className="text-xs text-muted">
                  {m.terms.seeFull} <Link href="/terms-of-use" target="_blank" className="text-purple underline">{m.terms.termsLink}</Link>.
                </p>
              </div>
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 w-5 h-5 rounded border-line text-purple focus:ring-purple/30"
                />
                <span className="text-sm text-ink">
                  {m.terms.agree}
                </span>
              </label>
            </div>
          )}

          {/* STEP 1 */}
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-ink flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple" /> {m.you.title}
                </h1>
                <p className="text-sm text-muted mt-1">{m.you.intro}</p>
              </div>
              <div>
                <Label>{m.you.fullName}</Label>
                <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder={m.you.namePlaceholder} />
              </div>
              <div>
                <Label>{m.you.role} <span className="text-muted font-normal">{m.optional}</span></Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={m.you.rolePlaceholder} />
              </div>
              <div>
                <Label>{m.you.county} <span className="text-muted font-normal">{m.optional}</span></Label>
                <select
                  value={countyId}
                  onChange={(e) => setCountyId(e.target.value)}
                  className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple/30"
                >
                  <option value="">{m.you.notNow}</option>
                  <optgroup label={m.you.live}>
                    {counties.filter((c) => c.is_active).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </optgroup>
                  <optgroup label={m.you.other}>
                    {counties.filter((c) => !c.is_active).map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>
          )}

          {/* STEP 2 */}
          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h1 className="text-2xl font-black text-ink flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-purple" /> {m.chapter.title}
                </h1>
                <p className="text-sm text-muted mt-1">
                  {m.chapter.intro}
                </p>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => setOrgMode("later")}
                  className={cn("flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold", orgMode === "later" ? "bg-purple text-white border-purple" : "bg-surface border-line text-ink")}
                >
                  {m.chapter.notNow}
                </button>
                <button
                  type="button"
                  onClick={() => setOrgMode("join")}
                  className={cn("flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold", orgMode === "join" ? "bg-purple text-white border-purple" : "bg-surface border-line text-ink")}
                >
                  {m.chapter.join}
                </button>
                <button
                  type="button"
                  onClick={() => setOrgMode("create")}
                  className={cn("flex-1 rounded-xl border px-4 py-2.5 text-sm font-semibold", orgMode === "create" ? "bg-purple text-white border-purple" : "bg-surface border-line text-ink")}
                >
                  {m.chapter.create}
                </button>
              </div>

              {orgMode === "later" ? (
                <p className="rounded-xl border border-line bg-paper px-4 py-3 text-sm text-muted">
                  {m.chapter.later}
                </p>
              ) : orgMode === "join" ? (
                <div>
                  <Label>{m.chapter.choose}</Label>
                  <select
                    value={orgId}
                    onChange={(e) => setOrgId(e.target.value)}
                    className="w-full rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-purple/30"
                  >
                    <option value="">{m.chapter.select}</option>
                    {orgsInCounty.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}{o.verification_status !== "verified" ? ` ${m.chapter.pending}` : ""}
                      </option>
                    ))}
                  </select>
                  {orgsInCounty.length === 0 && (
                    <p className="text-xs text-muted mt-2">
                      {m.chapter.none}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <Label>{m.chapter.orgName}</Label>
                    <Input value={newOrgName} onChange={(e) => setNewOrgName(e.target.value)} placeholder={m.chapter.orgNamePlaceholder} />
                  </div>
                  <div>
                    <Label>{m.chapter.orgDesc} <span className="text-muted font-normal">{m.optional}</span></Label>
                    <Textarea rows={3} value={newOrgDesc} onChange={(e) => setNewOrgDesc(e.target.value)} placeholder={m.chapter.orgDescPlaceholder} />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3 */}
          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-black text-ink flex items-center gap-2">
                  <Heart className="w-5 h-5 text-magenta" /> {m.femtorship.title}
                </h1>
                <p className="text-sm text-muted mt-1">
                  {m.femtorship.intro}
                </p>
              </div>

              <div className="space-y-2">
                <Label>{Q.in_leadership_role}</Label>
                <YesNo value={inLeadership} onChange={setInLeadership} />
                {inLeadership && (
                  <Input className="mt-2" value={leadershipDetail} onChange={(e) => setLeadershipDetail(e.target.value)} placeholder={Q.leadership_detail} />
                )}
              </div>

              <div className="space-y-2">
                <Label>{Q.has_guide}</Label>
                <YesNo value={hasGuide} onChange={setHasGuide} />
                {hasGuide && (
                  <Input className="mt-2" value={relationship} onChange={(e) => setRelationship(e.target.value)} placeholder={Q.relationship_nature} />
                )}
              </div>

              <div className="rounded-2xl border border-line bg-purple-050/40 p-4 space-y-4">
                <p className="text-sm font-bold text-purple">{m.femtorship.asFemtee}</p>
                <div className="space-y-2">
                  <Label>{Q.barriers}</Label>
                  <Textarea rows={2} value={barriers} onChange={(e) => setBarriers(e.target.value)} placeholder={m.femtorship.barriersPlaceholder} />
                  <div className="pt-1"><YesNo value={wantsMentor} onChange={setWantsMentor} /></div>
                  <p className="text-xs text-muted">{m.femtorship.wantMatch}</p>
                </div>
                <div className="space-y-2">
                  <Label>{Q.guidance_areas}</Label>
                  <PickWithOther options={FOCUS_AREAS} value={guidanceAreas} onChange={setGuidanceAreas} max={3} labelFor={(o) => fm.area[o] ?? o} />
                </div>
                <div className="space-y-2">
                  <Label>{Q.desired_qualities}</Label>
                  <MultiPills options={FEMTOR_QUALITIES} value={qualities} onChange={setQualities} labelFor={(o) => fm.quality[o] ?? o} />
                </div>
              </div>

              <div className="rounded-2xl border border-line bg-magenta-050/40 p-4 space-y-4">
                <p className="text-sm font-bold text-magenta">{m.femtorship.asFemtor}</p>
                <div className="space-y-2">
                  <Label>{Q.can_provide}</Label>
                  <YesNo value={canProvide} onChange={setCanProvide} />
                </div>
                {canProvide && (
                  <>
                    <div className="space-y-2">
                      <Label>{Q.support_offered}</Label>
                      <PickWithOther options={FOCUS_AREAS} value={supportOffered} onChange={setSupportOffered} labelFor={(o) => fm.area[o] ?? o} />
                    </div>
                    <div className="space-y-2">
                      <Label>{m.femtorship.verify}</Label>
                      <p className="text-xs text-muted">{m.femtorship.verifyHint}</p>
                      <MentorDocuments docs={[]} compact />
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-2">
                <Label>{Q.support_detail}</Label>
                <Textarea rows={2} value={supportDetail} onChange={(e) => setSupportDetail(e.target.value)} placeholder={m.femtorship.detailPlaceholder} />
              </div>
            </div>
          )}

          {error && (
            <p className="mt-5 text-sm text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">{error}</p>
          )}

          {/* Nav */}
          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || loading}
            >
              <ArrowLeft className="w-4 h-4 rtl:rotate-180" /> {m.back}
            </Button>
            {step < STEPS.length - 1 ? (
              <Button onClick={() => setStep((s) => s + 1)} disabled={!canNext}>
                {m.continue} <ArrowRight className="w-4 h-4 rtl:rotate-180" />
              </Button>
            ) : (
              <Button onClick={submit} disabled={loading}>
                {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : m.finish}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
