/**
 * Public pages a Hub super administrator can change in edit mode, in the order the
 * "Edit website" menu lists them. Choosing one opens it through /edit-site, which turns
 * edit mode on. Add a page here when it gains EditableText, EditableImage, PageShell or
 * LegalPage.
 */
export const EDITABLE_PAGES: { label: string; path: string; hint?: string }[] = [
  { label: "Home page", path: "/" },
  { label: "About the Hub", path: "/about" },
  { label: "Our work", path: "/our-work" },
  { label: "County networks", path: "/counties", hint: "Each county's page too" },
  { label: "Activity images", path: "/activity-images" },
  { label: "Press releases", path: "/press" },
  { label: "Downloads & reports", path: "/resources" },
  { label: "Newsletter", path: "/newsletter" },
  { label: "Opportunities", path: "/opportunities" },
  { label: "Privacy policy", path: "/privacy-policy", hint: "Whole policy, per language" },
  { label: "Terms of use", path: "/terms-of-use", hint: "Whole policy, per language" },
  { label: "Data use & deletion", path: "/data", hint: "Whole policy, per language" },
];
