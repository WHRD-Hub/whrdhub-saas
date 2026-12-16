import type { NavLabel } from "@/lib/i18n/messages/common";

/**
 * Site-wide links and the public navigation tree.
 * The nav mirrors whrdhub.org. Marketing pages that we host live here;
 * everything else deep-links back to whrdhub.org for now.
 */

/**
 * The reporting platform now lives inside this app, so these are internal
 * routes. NEXT_PUBLIC_REPORTING_URL is kept only so an old deployment can be
 * pointed at during a cut-over; it is not used for navigation any more.
 */
export const links = {
  /** Public, anonymous-friendly report form. */
  reportAbuse: "/report",
  /** A member's own reports. */
  reportingDashboard: "/dashboard/reports",
  /** The response team's reporting console. */
  reportingConsole: "/hub/reporting",
  donate: "https://whrdhub.org/donate-now/",
};

/** Labels are keys into commonMessages.nav (lib/i18n/messages/common.ts), shown in the visitor's language. */
export interface NavChild {
  label: NavLabel;
  href: string;
  external?: boolean;
}
export interface NavItem {
  label: NavLabel;
  href?: string;
  children?: NavChild[];
}

const wh = (p: string) => `https://whrdhub.org${p}`;

export const NAV: NavItem[] = [
  { label: "home", href: "/" },
  {
    label: "aboutUs",
    children: [
      { label: "aboutHub", href: "/about" },
      { label: "ourImpact", href: "/about#impact" },
      { label: "boardStaff", href: "/about#board" },
      { label: "ourPartners", href: "/about#partners" },
    ],
  },
  {
    label: "ourWork",
    children: [
      { label: "ourCauses", href: "/our-work" },
      { label: "countyNetworks", href: "/counties" },
      { label: "activityImages", href: "/activity-images" },
      { label: "pressReleases", href: "/press" },
      { label: "newsEvents", href: wh("/gallery/"), external: true },
    ],
  },
  {
    label: "voices",
    children: [
      { label: "blog", href: "/blog" },
      { label: "downloads", href: "/resources" },
      { label: "newsletter", href: "/newsletter" },
    ],
  },
  {
    label: "getInvolved",
    children: [
      { label: "networks", href: "/organizations" },
      { label: "opportunities", href: "/opportunities" },
      { label: "contactUs", href: "/contact" },
    ],
  },
];
