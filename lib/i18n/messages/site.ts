import type { Dictionary } from "../dictionary";

/**
 * The Hub's own words that several public pages share: vision, mission, the six pillars,
 * the quote from the UN Special Rapporteur. lib/data.ts keeps the English originals for
 * anything that is not shown to visitors.
 */
type Pillar = { title: string; body: string };

const en = {
  tagline: "A home for women human rights defenders across Kenya & Beyond",
  vision: "An empowered, just, and equitable society where women human rights defenders thrive to their full potential.",
  mission: "We amplify and enhance holistic protection programs that invest in femtorship and economic empowerment of networks of women human rights defenders.",
  quote: {
    text: "Many women human rights defenders are active at the start of a crisis, before it becomes a conflict, helping people to reach safety or to find what they need to stay alive. They are present throughout the darkest days, holding communities together.",
    who: "Mary Lawlor",
    role: "UN Special Rapporteur on Human Rights Defenders",
  },
  pillars: [
    { title: "Safety and Security", body: "Actions that keep women defenders safe, through a gender-sensitive approach." },
    { title: "Wellbeing", body: "Making sure women defenders stay grounded, emotionally and physically." },
    { title: "Livelihoods", body: "Backing investments in startups by women defenders so they can sustain themselves and their work." },
    { title: "Femtorship", body: "Growing the next generation of women defenders and activists, defender to defender." },
    { title: "Movement and Partnership", body: "Building strong networks nationally, regionally, and across the continent to respond to the anti-rights movement." },
    { title: "Institution Building", body: "Strong governance, clear systems, and sustainable funding that position the Hub for the long term." },
  ] as Pillar[],
};

export type SiteMessages = typeof en;

export const siteMessages: Dictionary<SiteMessages> = {
  en,
  sw: {
    tagline: "Makao ya watetezi wanawake wa haki za binadamu kote Kenya na kwingineko",
    vision: "Jamii iliyowezeshwa, yenye haki na usawa ambapo watetezi wanawake wa haki za binadamu wanastawi kufikia uwezo wao kamili.",
    mission: "Tunakuza na kuimarisha programu kamili za ulinzi zinazowekeza katika ushauri na uwezeshaji wa kiuchumi wa mitandao ya watetezi wanawake wa haki za binadamu.",
    quote: {
      text: "Watetezi wengi wanawake wa haki za binadamu huwa kazini mwanzoni mwa mgogoro, kabla haujawa vita, wakiwasaidia watu kufika mahali salama au kupata wanachohitaji ili kuishi. Wapo katika siku zote za giza, wakishikilia jamii pamoja.",
      who: "Mary Lawlor",
      role: "Mwandishi Maalum wa Umoja wa Mataifa kuhusu Watetezi wa Haki za Binadamu",
    },
    pillars: [
      { title: "Usalama na Ulinzi", body: "Hatua zinazowaweka watetezi wanawake salama, kwa mtazamo unaozingatia jinsia." },
      { title: "Ustawi", body: "Kuhakikisha watetezi wanawake wanabaki imara, kihisia na kimwili." },
      { title: "Riziki", body: "Kuunga mkono uwekezaji katika biashara changa za watetezi wanawake ili wajikimu wao na kazi yao." },
      { title: "Ushauri", body: "Kukuza kizazi kijacho cha watetezi na wanaharakati wanawake, kutoka mtetezi kwa mtetezi." },
      { title: "Vuguvugu na Ushirikiano", body: "Kujenga mitandao imara kitaifa, kikanda na barani kote ili kukabiliana na vuguvugu linalopinga haki." },
      { title: "Ujenzi wa Taasisi", body: "Utawala imara, mifumo iliyo wazi na ufadhili endelevu unaoiweka Hub tayari kwa muda mrefu." },
    ],
  },
  fr: {
    tagline: "Un foyer pour les femmes défenseures des droits humains au Kenya et au-delà",
    vision: "Une société autonome, juste et équitable où les femmes défenseures des droits humains s'épanouissent pleinement.",
    mission: "Nous amplifions et renforçons des programmes de protection globale qui investissent dans le mentorat et l'autonomisation économique des réseaux de femmes défenseures des droits humains.",
    quote: {
      text: "De nombreuses femmes défenseures des droits humains agissent dès le début d'une crise, avant qu'elle ne devienne un conflit, en aidant les gens à se mettre en sécurité ou à trouver ce dont ils ont besoin pour survivre. Elles sont présentes tout au long des jours les plus sombres et maintiennent la cohésion des communautés.",
      who: "Mary Lawlor",
      role: "Rapporteuse spéciale des Nations unies sur la situation des défenseurs des droits humains",
    },
    pillars: [
      { title: "Sûreté et sécurité", body: "Des actions qui protègent les femmes défenseures, selon une approche sensible au genre." },
      { title: "Bien-être", body: "Veiller à ce que les femmes défenseures restent solides, sur le plan émotionnel et physique." },
      { title: "Moyens de subsistance", body: "Soutenir les investissements dans les jeunes entreprises de femmes défenseures pour qu'elles puissent subvenir à leurs besoins et à leur travail." },
      { title: "Mentorat", body: "Former la prochaine génération de femmes défenseures et militantes, de défenseure à défenseure." },
      { title: "Mouvement et partenariat", body: "Bâtir des réseaux solides aux niveaux national, régional et continental pour répondre au mouvement anti-droits." },
      { title: "Renforcement institutionnel", body: "Une gouvernance solide, des systèmes clairs et un financement durable qui ancrent le Hub dans la durée." },
    ],
  },
  pt: {
    tagline: "Uma casa para as mulheres defensoras dos direitos humanos no Quénia e além",
    vision: "Uma sociedade capacitada, justa e equitativa onde as mulheres defensoras dos direitos humanos prosperam em todo o seu potencial.",
    mission: "Ampliamos e reforçamos programas de proteção integral que investem na mentoria e no empoderamento económico das redes de mulheres defensoras dos direitos humanos.",
    quote: {
      text: "Muitas mulheres defensoras dos direitos humanos estão ativas no início de uma crise, antes de se tornar um conflito, ajudando as pessoas a chegar a um lugar seguro ou a encontrar aquilo de que precisam para sobreviver. Estão presentes durante os dias mais sombrios, mantendo as comunidades unidas.",
      who: "Mary Lawlor",
      role: "Relatora Especial da ONU sobre a situação dos defensores dos direitos humanos",
    },
    pillars: [
      { title: "Proteção e segurança", body: "Ações que mantêm as mulheres defensoras em segurança, com uma abordagem sensível ao género." },
      { title: "Bem-estar", body: "Garantir que as mulheres defensoras se mantêm equilibradas, emocional e fisicamente." },
      { title: "Meios de subsistência", body: "Apoiar investimentos em empresas de mulheres defensoras para que possam sustentar-se a si e ao seu trabalho." },
      { title: "Mentoria", body: "Formar a próxima geração de mulheres defensoras e ativistas, de defensora para defensora." },
      { title: "Movimento e parceria", body: "Construir redes fortes a nível nacional, regional e continental para responder ao movimento contra os direitos." },
      { title: "Fortalecimento institucional", body: "Governação forte, sistemas claros e financiamento sustentável que preparam o Hub para o longo prazo." },
    ],
  },
  de: {
    tagline: "Ein Zuhause für Menschenrechtsverteidigerinnen in Kenia und darüber hinaus",
    vision: "Eine gestärkte, gerechte und gleichberechtigte Gesellschaft, in der Menschenrechtsverteidigerinnen ihr volles Potenzial entfalten.",
    mission: "Wir stärken und erweitern ganzheitliche Schutzprogramme, die in Mentoring und die wirtschaftliche Stärkung von Netzwerken von Menschenrechtsverteidigerinnen investieren.",
    quote: {
      text: "Viele Menschenrechtsverteidigerinnen sind schon zu Beginn einer Krise aktiv, bevor sie zum Konflikt wird, und helfen Menschen, sich in Sicherheit zu bringen oder das Nötigste zum Überleben zu finden. Sie sind in den dunkelsten Tagen präsent und halten Gemeinschaften zusammen.",
      who: "Mary Lawlor",
      role: "UN-Sonderberichterstatterin über die Lage von Menschenrechtsverteidigern",
    },
    pillars: [
      { title: "Schutz und Sicherheit", body: "Maßnahmen, die Verteidigerinnen mit einem geschlechtersensiblen Ansatz schützen." },
      { title: "Wohlbefinden", body: "Dafür sorgen, dass Verteidigerinnen emotional und körperlich stabil bleiben." },
      { title: "Lebensgrundlagen", body: "Investitionen in Unternehmen von Verteidigerinnen fördern, damit sie sich und ihre Arbeit tragen können." },
      { title: "Mentoring", body: "Die nächste Generation von Verteidigerinnen und Aktivistinnen heranbilden, von Verteidigerin zu Verteidigerin." },
      { title: "Bewegung und Partnerschaft", body: "Starke Netzwerke auf nationaler, regionaler und kontinentaler Ebene aufbauen, um der Anti-Rechte-Bewegung zu begegnen." },
      { title: "Institutionsaufbau", body: "Gute Führung, klare Abläufe und nachhaltige Finanzierung, die den Hub langfristig aufstellen." },
    ],
  },
  ar: {
    tagline: "بيت للمدافعات عن حقوق الإنسان في كينيا وخارجها",
    vision: "مجتمع ممكَّن وعادل ومنصف تزدهر فيه المدافعات عن حقوق الإنسان إلى أقصى إمكاناتهن.",
    mission: "نعمل على توسيع وتعزيز برامج الحماية الشاملة التي تستثمر في الإرشاد والتمكين الاقتصادي لشبكات المدافعات عن حقوق الإنسان.",
    quote: {
      text: "كثير من المدافعات عن حقوق الإنسان ينشطن في بداية الأزمة، قبل أن تتحول إلى نزاع، فيساعدن الناس على الوصول إلى الأمان أو إيجاد ما يحتاجونه للبقاء على قيد الحياة. وهنّ حاضرات طوال أحلك الأيام، يحافظن على تماسك المجتمعات.",
      who: "ماري لولر",
      role: "المقررة الخاصة للأمم المتحدة المعنية بحالة المدافعين عن حقوق الإنسان",
    },
    pillars: [
      { title: "السلامة والأمن", body: "إجراءات تحافظ على سلامة المدافعات، وفق نهج يراعي النوع الاجتماعي." },
      { title: "الرفاه", body: "التأكد من أن المدافعات يبقين متماسكات نفسيًا وجسديًا." },
      { title: "سبل العيش", body: "دعم الاستثمار في المشاريع الناشئة للمدافعات حتى يتمكنّ من إعالة أنفسهن ومواصلة عملهن." },
      { title: "الإرشاد", body: "تنشئة الجيل القادم من المدافعات والناشطات، من مدافعة إلى مدافعة." },
      { title: "الحركة والشراكة", body: "بناء شبكات قوية على المستوى الوطني والإقليمي والقاري للتصدي للحركة المناهضة للحقوق." },
      { title: "بناء المؤسسة", body: "حوكمة قوية وأنظمة واضحة وتمويل مستدام يهيئ المركز للمدى الطويل." },
    ],
  },
};
