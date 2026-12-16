import type { Dictionary } from "../dictionary";
import { FOCUS_AREAS, FEMTOR_QUALITIES } from "@/lib/data";

/**
 * The femtorship questionnaire and its vocabulary.
 *
 * Focus areas and femtor qualities are SAVED in English (lib/data.ts) because matching compares
 * them; only their labels are translated. Look a label up by the saved English value:
 * m.area[value] ?? value (a value someone typed under "Other" has no label and shows as typed).
 */
type Labels = Record<string, string>;

const en = {
  yes: "Yes",
  no: "No",
  other: "Other",
  otherPlaceholder: "Please specify",
  otherAria: "Other, please specify",
  pickMax: (n: number) => `Pick a maximum of ${n}`,
  chosen: (c: number, n: number) => `(${c} of ${n} chosen)`,
  questions: {
    in_leadership_role: "Are you currently in any leadership role?",
    leadership_detail: "If yes, tell us a little about that role.",
    has_guide: "Do you have someone who guides you in your work?",
    relationship_nature: "How would you describe that relationship?",
    barriers: "What are the main barriers to having a femtor, and would you be interested in having one?",
    desired_qualities: "What qualities would you look for in a femtor?",
    guidance_areas: "Are there specific areas where you need guidance to strengthen your human rights work or advocacy?",
    guidance_areas_hint: "Pick a maximum of 3",
    can_provide: "Are you in a capacity to provide femtorship to others?",
    support_offered: "What kinds of support can you provide?",
    support_detail: "Anything else you would like a match to know? (any special needs)",
  },
  area: Object.fromEntries(FOCUS_AREAS.map((a) => [a, a])) as Labels,
  quality: Object.fromEntries(FEMTOR_QUALITIES.map((q) => [q, q])) as Labels,
};

export type FemtorshipMessages = typeof en;

/** Labels for lib/data.ts FOCUS_AREAS and FEMTOR_QUALITIES, in their order. */
const labels = (areas: string[], qualities: string[]) => ({
  area: Object.fromEntries(FOCUS_AREAS.map((a, i) => [a, areas[i]])) as Labels,
  quality: Object.fromEntries(FEMTOR_QUALITIES.map((q, i) => [q, qualities[i]])) as Labels,
});

export const femtorshipMessages: Dictionary<FemtorshipMessages> = {
  en,
  sw: {
    yes: "Ndiyo",
    no: "Hapana",
    other: "Nyingine",
    otherPlaceholder: "Tafadhali fafanua",
    otherAria: "Nyingine, tafadhali fafanua",
    pickMax: (n: number) => `Chagua yasiyozidi ${n}`,
    chosen: (c: number, n: number) => `(${c} kati ya ${n} yamechaguliwa)`,
    questions: {
      in_leadership_role: "Je, kwa sasa uko katika nafasi yoyote ya uongozi?",
      leadership_detail: "Ikiwa ndiyo, tueleze kidogo kuhusu nafasi hiyo.",
      has_guide: "Je, una mtu anayekuongoza katika kazi yako?",
      relationship_nature: "Ungeuelezaje uhusiano huo?",
      barriers: "Ni vikwazo gani vikuu vya kupata mshauri, na je, ungependa kuwa na mmoja?",
      desired_qualities: "Ni sifa gani ungetafuta kwa mshauri?",
      guidance_areas: "Je, kuna maeneo mahususi unayohitaji mwongozo ili kuimarisha kazi yako ya haki za binadamu au utetezi?",
      guidance_areas_hint: "Chagua yasiyozidi 3",
      can_provide: "Je, una uwezo wa kuwashauri wengine?",
      support_offered: "Ni aina gani za msaada unaweza kutoa?",
      support_detail: "Kuna jambo jingine ungependa mtu utakayeunganishwa naye ajue? (mahitaji yoyote maalum)",
    },
    ...labels(
      ["Utetezi wa kisheria", "Usalama wa kidijitali", "Usalama wa mwili", "Ustawi na kujitunza", "Uchangishaji fedha na ruzuku", "Uongozi wa shirika", "Uhamasishaji wa jamii", "Vyombo vya habari na usimulizi", "Sera na ushawishi", "Utafiti na uwekaji kumbukumbu", "Usimamizi wa fedha", "Kuzungumza hadharani"],
      ["Mwenye uzoefu katika fani yangu", "Msikilizaji mzuri", "Mwenye mtandao mpana", "Mvumilivu na mwenye kutia moyo", "Mfikiriaji wa kimkakati", "Anayepatikana na wa kutegemewa", "Heshima", "Usimamizi wa muda"],
    ),
  },
  fr: {
    yes: "Oui",
    no: "Non",
    other: "Autre",
    otherPlaceholder: "Veuillez préciser",
    otherAria: "Autre, veuillez préciser",
    pickMax: (n: number) => `Choisissez-en ${n} au maximum`,
    chosen: (c: number, n: number) => `(${c} sur ${n} choisis)`,
    questions: {
      in_leadership_role: "Occupez-vous actuellement un poste de responsabilité ?",
      leadership_detail: "Si oui, parlez-nous un peu de ce rôle.",
      has_guide: "Avez-vous quelqu'un qui vous guide dans votre travail ?",
      relationship_nature: "Comment décririez-vous cette relation ?",
      barriers: "Quels sont les principaux obstacles pour avoir une mentore, et aimeriez-vous en avoir une ?",
      desired_qualities: "Quelles qualités rechercheriez-vous chez une mentore ?",
      guidance_areas: "Y a-t-il des domaines précis dans lesquels vous avez besoin d'accompagnement pour renforcer votre travail de défense des droits humains ou de plaidoyer ?",
      guidance_areas_hint: "Choisissez-en 3 au maximum",
      can_provide: "Êtes-vous en mesure d'accompagner d'autres personnes ?",
      support_offered: "Quels types de soutien pouvez-vous apporter ?",
      support_detail: "Autre chose que vous aimeriez que votre binôme sache ? (besoins particuliers)",
    },
    ...labels(
      ["Plaidoyer juridique", "Sécurité numérique", "Sécurité physique", "Bien-être et prendre soin de soi", "Collecte de fonds et subventions", "Direction d'organisation", "Mobilisation communautaire", "Médias et récits", "Politiques publiques et lobbying", "Recherche et documentation", "Gestion financière", "Prise de parole en public"],
      ["Expérimentée dans mon domaine", "À l'écoute", "Bien entourée", "Patiente et encourageante", "Esprit stratégique", "Disponible et fiable", "Respect", "Gestion du temps"],
    ),
  },
  pt: {
    yes: "Sim",
    no: "Não",
    other: "Outro",
    otherPlaceholder: "Especifique, por favor",
    otherAria: "Outro, especifique, por favor",
    pickMax: (n: number) => `Escolha no máximo ${n}`,
    chosen: (c: number, n: number) => `(${c} de ${n} escolhidos)`,
    questions: {
      in_leadership_role: "Ocupa atualmente alguma função de liderança?",
      leadership_detail: "Se sim, conte-nos um pouco sobre essa função.",
      has_guide: "Tem alguém que a orienta no seu trabalho?",
      relationship_nature: "Como descreveria essa relação?",
      barriers: "Quais são as principais barreiras para ter uma mentora, e gostaria de ter uma?",
      desired_qualities: "Que qualidades procuraria numa mentora?",
      guidance_areas: "Há áreas específicas em que precisa de orientação para reforçar o seu trabalho de direitos humanos ou de advocacia?",
      guidance_areas_hint: "Escolha no máximo 3",
      can_provide: "Está em condições de dar mentoria a outras pessoas?",
      support_offered: "Que tipos de apoio pode oferecer?",
      support_detail: "Há mais alguma coisa que gostaria que a sua par soubesse? (necessidades especiais)",
    },
    ...labels(
      ["Advocacia jurídica", "Segurança digital", "Segurança física", "Bem-estar e autocuidado", "Angariação de fundos e subvenções", "Liderança organizacional", "Mobilização comunitária", "Media e narrativa", "Políticas públicas e lobbying", "Investigação e documentação", "Gestão financeira", "Falar em público"],
      ["Experiente na minha área", "Boa ouvinte", "Com boa rede de contactos", "Paciente e encorajadora", "Pensadora estratégica", "Disponível e fiável", "Respeito", "Gestão do tempo"],
    ),
  },
  de: {
    yes: "Ja",
    no: "Nein",
    other: "Andere",
    otherPlaceholder: "Bitte angeben",
    otherAria: "Andere, bitte angeben",
    pickMax: (n: number) => `Höchstens ${n} auswählen`,
    chosen: (c: number, n: number) => `(${c} von ${n} ausgewählt)`,
    questions: {
      in_leadership_role: "Haben Sie derzeit eine Leitungsfunktion inne?",
      leadership_detail: "Wenn ja, erzählen Sie uns ein wenig von dieser Rolle.",
      has_guide: "Gibt es jemanden, der Sie bei Ihrer Arbeit begleitet?",
      relationship_nature: "Wie würden Sie diese Beziehung beschreiben?",
      barriers: "Was steht einer Mentorin für Sie vor allem im Weg, und hätten Sie gern eine?",
      desired_qualities: "Welche Eigenschaften wären Ihnen bei einer Mentorin wichtig?",
      guidance_areas: "Gibt es Bereiche, in denen Sie Begleitung brauchen, um Ihre Menschenrechts- oder Advocacy-Arbeit zu stärken?",
      guidance_areas_hint: "Höchstens 3 auswählen",
      can_provide: "Können Sie selbst andere als Mentorin begleiten?",
      support_offered: "Welche Art von Unterstützung können Sie bieten?",
      support_detail: "Gibt es noch etwas, das Ihr Match wissen sollte? (besondere Bedürfnisse)",
    },
    ...labels(
      ["Rechtliche Interessenvertretung", "Digitale Sicherheit", "Körperliche Sicherheit", "Wohlbefinden und Selbstfürsorge", "Fundraising und Fördermittel", "Organisationsleitung", "Mobilisierung von Gemeinschaften", "Medien und Erzählen", "Politik und Lobbyarbeit", "Recherche und Dokumentation", "Finanzverwaltung", "Öffentliches Sprechen"],
      ["Erfahren in meinem Bereich", "Gute Zuhörerin", "Gut vernetzt", "Geduldig und ermutigend", "Strategisch denkend", "Erreichbar und verlässlich", "Respekt", "Zeitmanagement"],
    ),
  },
  ar: {
    yes: "نعم",
    no: "لا",
    other: "أخرى",
    otherPlaceholder: "يرجى التحديد",
    otherAria: "أخرى، يرجى التحديد",
    pickMax: (n: number) => `اختاري ${n} كحد أقصى`,
    chosen: (c: number, n: number) => `(تم اختيار ${c} من ${n})`,
    questions: {
      in_leadership_role: "هل تشغلين حاليًا أي دور قيادي؟",
      leadership_detail: "إذا كان الجواب نعم، أخبرينا قليلًا عن هذا الدور.",
      has_guide: "هل لديكِ من يرشدك في عملك؟",
      relationship_nature: "كيف تصفين هذه العلاقة؟",
      barriers: "ما أبرز العوائق أمام وجود مرشدة لكِ، وهل تودّين أن تكون لكِ واحدة؟",
      desired_qualities: "ما الصفات التي تبحثين عنها في المرشدة؟",
      guidance_areas: "هل هناك مجالات محددة تحتاجين فيها إلى إرشاد لتعزيز عملك في حقوق الإنسان أو المناصرة؟",
      guidance_areas_hint: "اختاري 3 كحد أقصى",
      can_provide: "هل أنتِ قادرة على إرشاد الأخريات؟",
      support_offered: "ما أنواع الدعم التي يمكنكِ تقديمها؟",
      support_detail: "هل هناك شيء آخر تودّين أن تعرفه شريكتك؟ (أي احتياجات خاصة)",
    },
    ...labels(
      ["المناصرة القانونية", "الأمن الرقمي", "السلامة الجسدية", "الرفاه والعناية بالذات", "جمع التبرعات والمنح", "القيادة المؤسسية", "حشد المجتمع", "الإعلام ورواية القصص", "السياسات والضغط", "البحث والتوثيق", "الإدارة المالية", "الخطابة أمام الجمهور"],
      ["خبيرة في مجالي", "مستمعة جيدة", "واسعة العلاقات", "صبورة ومشجعة", "تفكير استراتيجي", "متاحة وموثوقة", "الاحترام", "إدارة الوقت"],
    ),
  },
};
