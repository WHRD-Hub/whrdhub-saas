import type { Dictionary } from "../dictionary";

/**
 * The frame of the policy pages (privacy, terms, data). The policies' own text is edited per
 * language in edit mode (components/site-edit/editable-document.tsx), not translated here: legal
 * wording should be a checked translation, not a guess.
 */
type Page = { eyebrow: string; title: string; intro: string };

const en = {
  lastUpdated: "Last updated:",
  notInYourLanguage: "This page is not yet available in your language, so it is shown in English.",
  questions: "Questions about this page? Email",
  orVisit: "or visit our",
  contactPage: "contact page",
  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    intro: "The Women Human Rights Defenders Hub (“the Hub”, “we”, “us”) runs whrdhub.org and the WHRD Hub member platform. This policy explains what personal data we collect, why we collect it, who we share it with, and the choices you have. Because our users are human rights defenders, we treat privacy and safety as one and the same thing.",
  } as Page,
  terms: { eyebrow: "Legal", title: "Terms of Use", intro: "These terms govern your use of whrdhub.org and the WHRD Hub member platform, operated by the Women Human Rights Defenders Hub (“the Hub”, “we”, “us”). By creating an account or using the site, you agree to them." } as Page,
  data: { eyebrow: "Data protection", title: "Data use and deletion", intro: "The Women Human Rights Defenders Hub is the data controller for personal data processed through whrdhub.org and the WHRD Hub platform. This page explains what we hold, the basis on which we hold it, the rights you have under Kenyan law, and exactly how to delete your account and your data." } as Page,
};

export type LegalMessages = typeof en;

export const legalMessages: Dictionary<LegalMessages> = {
  en,
  sw: {
    lastUpdated: "Ilisasishwa mwisho:",
    notInYourLanguage: "Ukurasa huu bado haupatikani kwa lugha yako, kwa hiyo unaonyeshwa kwa Kiingereza.",
    questions: "Una maswali kuhusu ukurasa huu? Tuma barua pepe kwa",
    orVisit: "au tembelea",
    contactPage: "ukurasa wetu wa mawasiliano",
    privacy: { eyebrow: "Kisheria", title: "Sera ya Faragha", intro: "Women Human Rights Defenders Hub (“Hub”, “sisi”) inaendesha whrdhub.org na jukwaa la wanachama la WHRD Hub. Sera hii inaeleza data binafsi tunazokusanya, kwa nini tunazikusanya, tunazishiriki na nani, na chaguo ulizonazo. Kwa kuwa watumiaji wetu ni watetezi wa haki za binadamu, tunachukulia faragha na usalama kuwa kitu kimoja." },
    terms: { eyebrow: "Kisheria", title: "Masharti ya Matumizi", intro: "Masharti haya yanasimamia matumizi yako ya whrdhub.org na jukwaa la wanachama la WHRD Hub, linaloendeshwa na Women Human Rights Defenders Hub (“Hub”, “sisi”). Kwa kufungua akaunti au kutumia tovuti, unakubali masharti haya." },
    data: { eyebrow: "Ulinzi wa data", title: "Matumizi na ufutaji wa data", intro: "Women Human Rights Defenders Hub ndiye mdhibiti wa data binafsi zinazochakatwa kupitia whrdhub.org na jukwaa la WHRD Hub. Ukurasa huu unaeleza tunachohifadhi, msingi wa kukihifadhi, haki zako chini ya sheria ya Kenya, na jinsi hasa ya kufuta akaunti yako na data yako." },
  },
  fr: {
    lastUpdated: "Dernière mise à jour :",
    notInYourLanguage: "Cette page n'est pas encore disponible dans votre langue ; elle est donc affichée en anglais.",
    questions: "Des questions sur cette page ? Écrivez à",
    orVisit: "ou consultez notre",
    contactPage: "page de contact",
    privacy: { eyebrow: "Mentions légales", title: "Politique de confidentialité", intro: "Le Women Human Rights Defenders Hub (« le Hub », « nous ») gère whrdhub.org et la plateforme des membres du WHRD Hub. Cette politique explique quelles données personnelles nous collectons, pourquoi, avec qui nous les partageons et quels choix vous avez. Nos utilisatrices étant des défenseures des droits humains, nous considérons la vie privée et la sécurité comme une seule et même chose." },
    terms: { eyebrow: "Mentions légales", title: "Conditions d'utilisation", intro: "Ces conditions régissent votre utilisation de whrdhub.org et de la plateforme des membres du WHRD Hub, gérées par le Women Human Rights Defenders Hub (« le Hub », « nous »). En créant un compte ou en utilisant le site, vous les acceptez." },
    data: { eyebrow: "Protection des données", title: "Utilisation et suppression des données", intro: "Le Women Human Rights Defenders Hub est responsable du traitement des données personnelles traitées via whrdhub.org et la plateforme WHRD Hub. Cette page explique ce que nous conservons, sur quelle base, les droits que vous avez en vertu du droit kényan et comment supprimer précisément votre compte et vos données." },
  },
  pt: {
    lastUpdated: "Última atualização:",
    notInYourLanguage: "Esta página ainda não está disponível no seu idioma, por isso é apresentada em inglês.",
    questions: "Dúvidas sobre esta página? Escreva para",
    orVisit: "ou visite a nossa",
    contactPage: "página de contacto",
    privacy: { eyebrow: "Informação legal", title: "Política de privacidade", intro: "O Women Human Rights Defenders Hub (“o Hub”, “nós”) gere o whrdhub.org e a plataforma de membros do WHRD Hub. Esta política explica que dados pessoais recolhemos, porquê, com quem os partilhamos e as escolhas que tem. Como as nossas utilizadoras são defensoras dos direitos humanos, tratamos a privacidade e a segurança como uma só coisa." },
    terms: { eyebrow: "Informação legal", title: "Termos de utilização", intro: "Estes termos regem a sua utilização do whrdhub.org e da plataforma de membros do WHRD Hub, geridos pelo Women Human Rights Defenders Hub (“o Hub”, “nós”). Ao criar uma conta ou utilizar o site, aceita-os." },
    data: { eyebrow: "Proteção de dados", title: "Utilização e eliminação de dados", intro: "O Women Human Rights Defenders Hub é o responsável pelo tratamento dos dados pessoais tratados através do whrdhub.org e da plataforma WHRD Hub. Esta página explica o que guardamos, com que fundamento, os direitos que tem ao abrigo da lei queniana e exatamente como eliminar a sua conta e os seus dados." },
  },
  de: {
    lastUpdated: "Zuletzt aktualisiert:",
    notInYourLanguage: "Diese Seite ist noch nicht in Ihrer Sprache verfügbar und wird daher auf Englisch angezeigt.",
    questions: "Fragen zu dieser Seite? Schreiben Sie an",
    orVisit: "oder besuchen Sie unsere",
    contactPage: "Kontaktseite",
    privacy: { eyebrow: "Rechtliches", title: "Datenschutzerklärung", intro: "Der Women Human Rights Defenders Hub („der Hub“, „wir“) betreibt whrdhub.org und die Mitgliederplattform des WHRD Hub. Diese Erklärung beschreibt, welche personenbezogenen Daten wir erheben, warum, an wen wir sie weitergeben und welche Wahlmöglichkeiten Sie haben. Da unsere Nutzerinnen Menschenrechtsverteidigerinnen sind, behandeln wir Datenschutz und Sicherheit als ein und dasselbe." },
    terms: { eyebrow: "Rechtliches", title: "Nutzungsbedingungen", intro: "Diese Bedingungen regeln Ihre Nutzung von whrdhub.org und der Mitgliederplattform des WHRD Hub, betrieben vom Women Human Rights Defenders Hub („der Hub“, „wir“). Mit der Erstellung eines Kontos oder der Nutzung der Website stimmen Sie ihnen zu." },
    data: { eyebrow: "Datenschutz", title: "Datennutzung und Löschung", intro: "Der Women Human Rights Defenders Hub ist Verantwortlicher für die über whrdhub.org und die WHRD-Hub-Plattform verarbeiteten personenbezogenen Daten. Diese Seite erklärt, was wir speichern, auf welcher Grundlage, welche Rechte Sie nach kenianischem Recht haben und wie Sie Ihr Konto und Ihre Daten genau löschen." },
  },
  ar: {
    lastUpdated: "آخر تحديث:",
    notInYourLanguage: "هذه الصفحة غير متوفرة بعد بلغتك، لذا تُعرض باللغة الإنجليزية.",
    questions: "لديكِ أسئلة عن هذه الصفحة؟ راسلينا على",
    orVisit: "أو زوري",
    contactPage: "صفحة التواصل",
    privacy: { eyebrow: "قانوني", title: "سياسة الخصوصية", intro: "يدير مركز المدافعات عن حقوق الإنسان (Women Human Rights Defenders Hub، «المركز»، «نحن») موقع whrdhub.org ومنصة أعضاء WHRD Hub. توضح هذه السياسة البيانات الشخصية التي نجمعها، ولماذا نجمعها، ومع من نشاركها، والخيارات المتاحة لكِ. ولأن مستخدماتنا مدافعات عن حقوق الإنسان، فإننا نتعامل مع الخصوصية والسلامة باعتبارهما أمرًا واحدًا." },
    terms: { eyebrow: "قانوني", title: "شروط الاستخدام", intro: "تنظّم هذه الشروط استخدامك لموقع whrdhub.org ومنصة أعضاء WHRD Hub التي يديرها مركز المدافعات عن حقوق الإنسان («المركز»، «نحن»). بإنشاء حساب أو استخدام الموقع، فإنكِ توافقين عليها." },
    data: { eyebrow: "حماية البيانات", title: "استخدام البيانات وحذفها", intro: "مركز المدافعات عن حقوق الإنسان هو المتحكم في البيانات الشخصية التي تتم معالجتها عبر whrdhub.org ومنصة WHRD Hub. توضح هذه الصفحة ما نحتفظ به، والأساس الذي نحتفظ به بموجبه، وحقوقك بموجب القانون الكيني، وكيفية حذف حسابك وبياناتك بالضبط." },
  },
};
