import Link from "next/link";
import { MapPin, Mail, Phone } from "lucide-react";
import { NAV } from "@/lib/site-nav";
import { getMessages } from "@/lib/i18n/server";
import { commonMessages } from "@/lib/i18n/messages/common";
import { SOCIALS } from "@/lib/team";
import { CONTACT } from "@/lib/site-content";
import { FacebookIcon, XIcon, InstagramIcon, LinkedinIcon, YoutubeIcon } from "@/components/social-icons";

const LOGO = "/main-logo.png";
const NGO_SOURCE_BADGE = "/NGOsource.png";
const NGO_SOURCE_HREF =
  "https://www.ngosource.org/about-equivalency-determination-on-file-badge";

const SOCIAL_LINKS = [
  { href: SOCIALS.facebook, label: "Facebook", Icon: FacebookIcon },
  { href: SOCIALS.x, label: "X", Icon: XIcon },
  { href: SOCIALS.instagram, label: "Instagram", Icon: InstagramIcon },
  { href: SOCIALS.linkedin, label: "LinkedIn", Icon: LinkedinIcon },
  { href: SOCIALS.youtube, label: "YouTube", Icon: YoutubeIcon },
];

export async function SiteFooter() {
  const m = await getMessages(commonMessages);
  return (
    <footer className="mt-20 border-t border-line bg-surface">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.6fr_1fr_1fr_1.2fr]">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO} alt="WHRD Hub" className="h-16 sm:h-20 w-auto" />
            <p className="mt-4 text-sm text-muted max-w-xs leading-relaxed">
              {m.footer.tagline}
            </p>

            {/* Social icons */}
            <div className="mt-6 flex items-center gap-2">
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-ink/70 hover:text-white hover:bg-purple hover:border-purple transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {NAV.filter((n) => n.children).slice(0, 2).map((group) => (
            <div key={group.label}>
              <p className="text-sm font-bold text-ink mb-3">{m.nav[group.label]}</p>
              <ul className="space-y-2">
                {group.children!.slice(0, 5).map((c) => (
                  <li key={c.label}>
                    <Link href={c.href} target={c.external ? "_blank" : undefined} className="text-sm text-muted hover:text-purple-700 transition-colors">
                      {m.nav[c.label]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <p className="text-sm font-bold text-ink mb-3">{m.footer.getInTouch}</p>
            <ul className="space-y-2.5 text-sm text-muted">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-purple" /> {CONTACT.address}
              </li>
              <li>
                <a href={`mailto:${CONTACT.email}`} className="flex items-center gap-2 hover:text-purple-700 transition-colors">
                  <Mail className="w-4 h-4 shrink-0 text-purple" /> {CONTACT.email}
                </a>
              </li>
              <li>
                <a href={`tel:${CONTACT.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 hover:text-purple-700 transition-colors">
                  <Phone className="w-4 h-4 shrink-0 text-purple" /> {CONTACT.phone}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-line text-center">
          <a
            href={NGO_SOURCE_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mb-5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={NGO_SOURCE_BADGE}
              alt={m.footer.ngoBadge}
              className="h-14 sm:h-16 w-auto mx-auto"
            />
          </a>
          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 mb-3">
            <Link href="/privacy-policy" className="text-xs text-muted hover:text-purple-700 transition-colors">
              {m.footer.privacy}
            </Link>
            <Link href="/terms-of-use" className="text-xs text-muted hover:text-purple-700 transition-colors">
              {m.footer.terms}
            </Link>
            <Link href="/data" className="text-xs text-muted hover:text-purple-700 transition-colors">
              {m.footer.dataUse}
            </Link>
            <Link href="/contact" className="text-xs text-muted hover:text-purple-700 transition-colors">
              {m.footer.contact}
            </Link>
          </nav>
          <p className="text-xs text-muted">
            {m.footer.rights(new Date().getFullYear())}
          </p>
        </div>
      </div>
    </footer>
  );
}
