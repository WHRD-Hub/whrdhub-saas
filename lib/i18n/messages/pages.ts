import type { Dictionary } from "../dictionary";

/**
 * The smaller public pages. Document titles, captions and dates come from lib/site-content.ts
 * and are the documents' own names; they are editable per language in edit mode where shown
 * with EditableText.
 */
type Header = { eyebrow: string; title: string; intro: string };

const en = {
  ourWork: {
    eyebrow: "Our causes",
    title: "Six pillars that hold the movement together",
    intro: "Everything the Hub does connects back to these pillars, from keeping defenders safe to growing the next generation through femtorship.",
    ctaTitle: "Be part of the work",
    ctaText: "Join your county network and help the movement grow.",
    ctaButton: "Join the Hub",
  },
  contact: {
    eyebrow: "Contact",
    title: "We would love to hear from you",
    intro: "Whether you are a defender looking to connect, a partner, or a supporter, reach out and our team will get back to you.",
    email: "Email us",
    where: "Where we work",
    whereText: "Eight county networks across Kenya, anchored in Nairobi.",
    report: "Report abuse",
    reportText: "Securely report an incident. Anonymous, encrypted, confidential.",
    watch: "Watch our work",
    watchText: "The Hub Kenya on YouTube.",
  },
  counties: {
    header: { eyebrow: "Our work", title: "County networks", intro: "Defenders organise close to home. These are the eight county networks where the Hub works today, each led by a local organisation on the ground." } as Header,
    explore: "Explore network",
  },
  press: {
    header: { eyebrow: "Our work", title: "Press releases", intro: "Where we stand on the issues that matter to women human rights defenders, in our own words." } as Header,
    read: "Read statement →",
  },
  opportunities: {
    header: { eyebrow: "Get involved", title: "Opportunities", intro: "Calls for partners, expressions of interest, and ways to work with the Hub. New opportunities are posted here as they open." } as Header,
    express: "Express interest",
    volunteerTitle: "Volunteer or intern with the Hub",
    volunteerText: "Bring your skills to the movement. We welcome volunteers and interns who want to support women human rights defenders.",
    getInTouch: "Get in touch",
  },
  activity: {
    header: { eyebrow: "Our work", title: "Activity images", intro: "Moments from the movement, captured across our county networks: trainings, convenings, days of activism, and the everyday work of protecting one another." } as Header,
  },
  deleted: {
    title: "This account has been deleted",
    text: "You have been signed out. If you think this was a mistake, or you would like the account brought back, get in touch with the Hub and we can restore it.",
    contact: "Contact the Hub",
    back: "Back to the website",
  },
  suspended: {
    title: "Your account is suspended",
    text: "The Hub has paused your access to the community. You cannot post, comment or support other members while this is in place.",
    help: "If you need help or are in danger, reporting is still open to you. Being suspended from the community does not close that door.",
    report: "Report abuse",
    appeal: "Appeal to the Hub",
    back: "Back to the website",
  },
  offline: {
    title: "You are offline",
    text: "This page needs a connection to load. Don't worry: any report you started or submitted while offline is saved safely on this device and will be sent automatically once you're back online.",
    check: "Check your connection and try again.",
  },
};

export type PagesMessages = typeof en;

export const pagesMessages: Dictionary<PagesMessages> = {
  en,
  sw: {
    ourWork: {
      eyebrow: "Malengo yetu",
      title: "Nguzo sita zinazoshikilia vuguvugu pamoja",
      intro: "Kila kitu Hub inachofanya kinarudi kwenye nguzo hizi, kuanzia kuwaweka watetezi salama hadi kukuza kizazi kijacho kupitia ushauri.",
      ctaTitle: "Kuwa sehemu ya kazi hii",
      ctaText: "Jiunge na mtandao wa kaunti yako na usaidie vuguvugu likue.",
      ctaButton: "Jiunge na Hub",
    },
    contact: {
      eyebrow: "Mawasiliano",
      title: "Tungependa kusikia kutoka kwako",
      intro: "Iwe wewe ni mtetezi unayetaka kuungana, mshirika au mfuasi, wasiliana nasi na timu yetu itakujibu.",
      email: "Tutumie barua pepe",
      where: "Tunapofanya kazi",
      whereText: "Mitandao minane ya kaunti kote Kenya, yenye makao Nairobi.",
      report: "Ripoti unyanyasaji",
      reportText: "Ripoti tukio kwa usalama. Bila kujulikana, kwa usimbaji fiche, kwa siri.",
      watch: "Tazama kazi yetu",
      watchText: "The Hub Kenya kwenye YouTube.",
    },
    counties: {
      header: { eyebrow: "Kazi yetu", title: "Mitandao ya kaunti", intro: "Watetezi hujipanga karibu na nyumbani. Hii ndiyo mitandao minane ya kaunti ambapo Hub inafanya kazi leo, kila mmoja ukiongozwa na shirika la mashinani." },
      explore: "Gundua mtandao",
    },
    press: {
      header: { eyebrow: "Kazi yetu", title: "Taarifa kwa vyombo vya habari", intro: "Msimamo wetu kuhusu masuala yanayowahusu watetezi wanawake wa haki za binadamu, kwa maneno yetu wenyewe." },
      read: "Soma taarifa →",
    },
    opportunities: {
      header: { eyebrow: "Shiriki", title: "Fursa", intro: "Miito ya washirika, maonyesho ya nia, na njia za kufanya kazi na Hub. Fursa mpya huwekwa hapa zinapofunguliwa." },
      express: "Onyesha nia",
      volunteerTitle: "Jitolee au fanya mafunzo kazini na Hub",
      volunteerText: "Leta ujuzi wako kwenye vuguvugu. Tunawakaribisha wanaojitolea na wanafunzi wa mafunzo kazini wanaotaka kuwasaidia watetezi wanawake wa haki za binadamu.",
      getInTouch: "Wasiliana nasi",
    },
    activity: {
      header: { eyebrow: "Kazi yetu", title: "Picha za shughuli", intro: "Matukio kutoka kwa vuguvugu katika mitandao yetu ya kaunti: mafunzo, mikutano, siku za uanaharakati, na kazi ya kila siku ya kulindana." },
    },
    deleted: {
      title: "Akaunti hii imefutwa",
      text: "Umetolewa kwenye akaunti. Ikiwa unadhani ni kosa, au ungependa akaunti irejeshwe, wasiliana na Hub nasi tunaweza kuirejesha.",
      contact: "Wasiliana na Hub",
      back: "Rudi kwenye tovuti",
    },
    suspended: {
      title: "Akaunti yako imesimamishwa",
      text: "Hub imesitisha ufikiaji wako wa jamii. Huwezi kuchapisha, kutoa maoni au kuwaunga mkono wanachama wengine wakati huu.",
      help: "Ikiwa unahitaji msaada au uko hatarini, bado unaweza kuripoti. Kusimamishwa kwenye jamii hakufungi mlango huo.",
      report: "Ripoti unyanyasaji",
      appeal: "Kata rufaa kwa Hub",
      back: "Rudi kwenye tovuti",
    },
    offline: {
      title: "Huna mtandao",
      text: "Ukurasa huu unahitaji mtandao ili kufunguka. Usijali: ripoti yoyote uliyoanza au kutuma ukiwa nje ya mtandao imehifadhiwa salama kwenye kifaa hiki na itatumwa yenyewe utakaporudi mtandaoni.",
      check: "Kagua muunganisho wako kisha ujaribu tena.",
    },
  },
  fr: {
    ourWork: {
      eyebrow: "Nos causes",
      title: "Six piliers qui tiennent le mouvement ensemble",
      intro: "Tout ce que fait le Hub se rattache à ces piliers, de la sécurité des défenseures à la formation de la prochaine génération grâce au mentorat.",
      ctaTitle: "Participez au travail",
      ctaText: "Rejoignez le réseau de votre comté et aidez le mouvement à grandir.",
      ctaButton: "Rejoindre le Hub",
    },
    contact: {
      eyebrow: "Contact",
      title: "Nous serions ravies de vous lire",
      intro: "Que vous soyez une défenseure qui souhaite se connecter, une partenaire ou une soutien, écrivez-nous et notre équipe vous répondra.",
      email: "Écrivez-nous",
      where: "Où nous travaillons",
      whereText: "Huit réseaux de comté au Kenya, ancrés à Nairobi.",
      report: "Signaler un abus",
      reportText: "Signalez un incident en toute sécurité. Anonyme, chiffré, confidentiel.",
      watch: "Voir notre travail",
      watchText: "The Hub Kenya sur YouTube.",
    },
    counties: {
      header: { eyebrow: "Notre travail", title: "Réseaux de comté", intro: "Les défenseures s'organisent au plus près de chez elles. Voici les huit réseaux de comté où le Hub travaille aujourd'hui, chacun mené par une organisation locale." },
      explore: "Découvrir le réseau",
    },
    press: {
      header: { eyebrow: "Notre travail", title: "Communiqués de presse", intro: "Nos positions sur les enjeux qui comptent pour les femmes défenseures des droits humains, dans nos propres mots." },
      read: "Lire la déclaration →",
    },
    opportunities: {
      header: { eyebrow: "S'impliquer", title: "Opportunités", intro: "Appels à partenaires, manifestations d'intérêt et façons de travailler avec le Hub. Les nouvelles opportunités sont publiées ici dès leur ouverture." },
      express: "Manifester son intérêt",
      volunteerTitle: "Bénévolat ou stage au Hub",
      volunteerText: "Mettez vos compétences au service du mouvement. Nous accueillons bénévoles et stagiaires qui souhaitent soutenir les femmes défenseures des droits humains.",
      getInTouch: "Nous contacter",
    },
    activity: {
      header: { eyebrow: "Notre travail", title: "Photos des activités", intro: "Des moments du mouvement, saisis dans nos réseaux de comté : formations, rencontres, journées de mobilisation et le travail quotidien de protection mutuelle." },
    },
    deleted: {
      title: "Ce compte a été supprimé",
      text: "Vous avez été déconnectée. Si vous pensez qu'il s'agit d'une erreur ou souhaitez récupérer le compte, contactez le Hub : nous pouvons le restaurer.",
      contact: "Contacter le Hub",
      back: "Retour au site",
    },
    suspended: {
      title: "Votre compte est suspendu",
      text: "Le Hub a suspendu votre accès à la communauté. Pendant ce temps, vous ne pouvez ni publier, ni commenter, ni soutenir d'autres membres.",
      help: "Si vous avez besoin d'aide ou êtes en danger, le signalement reste ouvert. La suspension de la communauté ne ferme pas cette porte.",
      report: "Signaler un abus",
      appeal: "Faire appel auprès du Hub",
      back: "Retour au site",
    },
    offline: {
      title: "Vous êtes hors ligne",
      text: "Cette page a besoin d'une connexion pour s'afficher. Pas d'inquiétude : tout signalement commencé ou envoyé hors ligne est enregistré en sécurité sur cet appareil et sera envoyé automatiquement dès votre retour en ligne.",
      check: "Vérifiez votre connexion et réessayez.",
    },
  },
  pt: {
    ourWork: {
      eyebrow: "As nossas causas",
      title: "Seis pilares que mantêm o movimento unido",
      intro: "Tudo o que o Hub faz liga-se a estes pilares, desde manter as defensoras em segurança até formar a próxima geração através da mentoria.",
      ctaTitle: "Faça parte do trabalho",
      ctaText: "Junte-se à rede do seu condado e ajude o movimento a crescer.",
      ctaButton: "Juntar-se ao Hub",
    },
    contact: {
      eyebrow: "Contacto",
      title: "Gostaríamos muito de ouvir de si",
      intro: "Seja uma defensora que procura ligar-se, uma parceira ou apoiante, contacte-nos e a nossa equipa responderá.",
      email: "Escreva-nos",
      where: "Onde trabalhamos",
      whereText: "Oito redes de condado em todo o Quénia, com sede em Nairobi.",
      report: "Denunciar abuso",
      reportText: "Denuncie um incidente em segurança. Anónimo, cifrado, confidencial.",
      watch: "Veja o nosso trabalho",
      watchText: "The Hub Kenya no YouTube.",
    },
    counties: {
      header: { eyebrow: "O nosso trabalho", title: "Redes de condado", intro: "As defensoras organizam-se perto de casa. Estas são as oito redes de condado onde o Hub trabalha hoje, cada uma liderada por uma organização local." },
      explore: "Conhecer a rede",
    },
    press: {
      header: { eyebrow: "O nosso trabalho", title: "Comunicados de imprensa", intro: "A nossa posição sobre as questões que importam às mulheres defensoras dos direitos humanos, nas nossas palavras." },
      read: "Ler a declaração →",
    },
    opportunities: {
      header: { eyebrow: "Participe", title: "Oportunidades", intro: "Convites a parceiros, manifestações de interesse e formas de trabalhar com o Hub. As novas oportunidades são publicadas aqui quando abrem." },
      express: "Manifestar interesse",
      volunteerTitle: "Voluntariado ou estágio no Hub",
      volunteerText: "Traga as suas competências para o movimento. Acolhemos voluntárias e estagiárias que queiram apoiar mulheres defensoras dos direitos humanos.",
      getInTouch: "Fale connosco",
    },
    activity: {
      header: { eyebrow: "O nosso trabalho", title: "Imagens das atividades", intro: "Momentos do movimento, captados nas nossas redes de condado: formações, encontros, dias de ativismo e o trabalho diário de nos protegermos umas às outras." },
    },
    deleted: {
      title: "Esta conta foi eliminada",
      text: "A sua sessão foi terminada. Se acha que foi um engano, ou gostaria de recuperar a conta, contacte o Hub e podemos restaurá-la.",
      contact: "Contactar o Hub",
      back: "Voltar ao site",
    },
    suspended: {
      title: "A sua conta está suspensa",
      text: "O Hub suspendeu o seu acesso à comunidade. Enquanto isso durar, não pode publicar, comentar nem apoiar outras membros.",
      help: "Se precisar de ajuda ou estiver em perigo, a denúncia continua disponível. A suspensão da comunidade não fecha essa porta.",
      report: "Denunciar abuso",
      appeal: "Recorrer ao Hub",
      back: "Voltar ao site",
    },
    offline: {
      title: "Está offline",
      text: "Esta página precisa de ligação para abrir. Não se preocupe: qualquer denúncia que tenha começado ou enviado offline está guardada em segurança neste dispositivo e será enviada automaticamente quando voltar a estar online.",
      check: "Verifique a ligação e tente novamente.",
    },
  },
  de: {
    ourWork: {
      eyebrow: "Unsere Anliegen",
      title: "Sechs Säulen, die die Bewegung zusammenhalten",
      intro: "Alles, was der Hub tut, geht auf diese Säulen zurück: von der Sicherheit der Verteidigerinnen bis zur nächsten Generation, die durch Mentoring heranwächst.",
      ctaTitle: "Machen Sie mit",
      ctaText: "Treten Sie dem Netzwerk Ihres Countys bei und helfen Sie der Bewegung zu wachsen.",
      ctaButton: "Dem Hub beitreten",
    },
    contact: {
      eyebrow: "Kontakt",
      title: "Wir freuen uns, von Ihnen zu hören",
      intro: "Ob Sie als Verteidigerin Kontakt suchen, Partnerin oder Unterstützerin sind: Schreiben Sie uns, unser Team meldet sich.",
      email: "Schreiben Sie uns",
      where: "Wo wir arbeiten",
      whereText: "Acht County-Netzwerke in ganz Kenia, verankert in Nairobi.",
      report: "Missbrauch melden",
      reportText: "Einen Vorfall sicher melden. Anonym, verschlüsselt, vertraulich.",
      watch: "Unsere Arbeit ansehen",
      watchText: "The Hub Kenya auf YouTube.",
    },
    counties: {
      header: { eyebrow: "Unsere Arbeit", title: "County-Netzwerke", intro: "Verteidigerinnen organisieren sich nah an ihrem Zuhause. Das sind die acht County-Netzwerke, in denen der Hub heute arbeitet, jedes geleitet von einer Organisation vor Ort." },
      explore: "Netzwerk entdecken",
    },
    press: {
      header: { eyebrow: "Unsere Arbeit", title: "Pressemitteilungen", intro: "Unsere Haltung zu den Themen, die Menschenrechtsverteidigerinnen bewegen, in unseren eigenen Worten." },
      read: "Erklärung lesen →",
    },
    opportunities: {
      header: { eyebrow: "Mitmachen", title: "Möglichkeiten", intro: "Aufrufe an Partner, Interessenbekundungen und Wege, mit dem Hub zu arbeiten. Neue Möglichkeiten erscheinen hier, sobald sie offen sind." },
      express: "Interesse bekunden",
      volunteerTitle: "Ehrenamt oder Praktikum beim Hub",
      volunteerText: "Bringen Sie Ihre Fähigkeiten in die Bewegung ein. Wir freuen uns über Ehrenamtliche und Praktikantinnen, die Menschenrechtsverteidigerinnen unterstützen möchten.",
      getInTouch: "Kontakt aufnehmen",
    },
    activity: {
      header: { eyebrow: "Unsere Arbeit", title: "Bilder unserer Aktivitäten", intro: "Momente aus der Bewegung, festgehalten in unseren County-Netzwerken: Trainings, Treffen, Aktionstage und die alltägliche Arbeit, einander zu schützen." },
    },
    deleted: {
      title: "Dieses Konto wurde gelöscht",
      text: "Sie wurden abgemeldet. Wenn Sie glauben, dass das ein Fehler war, oder Ihr Konto zurückhaben möchten, wenden Sie sich an den Hub. Wir können es wiederherstellen.",
      contact: "Den Hub kontaktieren",
      back: "Zurück zur Website",
    },
    suspended: {
      title: "Ihr Konto ist gesperrt",
      text: "Der Hub hat Ihren Zugang zur Gemeinschaft ausgesetzt. Solange das gilt, können Sie keine Beiträge schreiben, kommentieren oder andere Mitglieder unterstützen.",
      help: "Wenn Sie Hilfe brauchen oder in Gefahr sind, können Sie weiterhin Meldungen machen. Die Sperre in der Gemeinschaft verschließt diese Tür nicht.",
      report: "Missbrauch melden",
      appeal: "Beim Hub widersprechen",
      back: "Zurück zur Website",
    },
    offline: {
      title: "Sie sind offline",
      text: "Diese Seite braucht eine Verbindung. Keine Sorge: Jede Meldung, die Sie offline begonnen oder abgeschickt haben, ist sicher auf diesem Gerät gespeichert und wird automatisch gesendet, sobald Sie wieder online sind.",
      check: "Prüfen Sie Ihre Verbindung und versuchen Sie es erneut.",
    },
  },
  ar: {
    ourWork: {
      eyebrow: "قضايانا",
      title: "ست ركائز تجمع الحركة",
      intro: "كل ما يفعله المركز يعود إلى هذه الركائز، من الحفاظ على سلامة المدافعات إلى تنشئة الجيل القادم من خلال الإرشاد.",
      ctaTitle: "كوني جزءًا من العمل",
      ctaText: "انضمي إلى شبكة مقاطعتك وساعدي الحركة على النمو.",
      ctaButton: "انضمي إلى المركز",
    },
    contact: {
      eyebrow: "اتصل بنا",
      title: "يسعدنا أن نسمع منكِ",
      intro: "سواء كنتِ مدافعة تبحثين عن تواصل، أو شريكة، أو داعمة، راسلينا وسيرد عليكِ فريقنا.",
      email: "راسلينا",
      where: "أين نعمل",
      whereText: "ثماني شبكات مقاطعات في أنحاء كينيا، مقرّها نيروبي.",
      report: "الإبلاغ عن انتهاك",
      reportText: "أبلغي عن حادثة بأمان. مجهول الهوية، مشفّر، سري.",
      watch: "شاهدي عملنا",
      watchText: "The Hub Kenya على يوتيوب.",
    },
    counties: {
      header: { eyebrow: "عملنا", title: "شبكات المقاطعات", intro: "تنظّم المدافعات أنفسهن قرب بيوتهن. هذه هي شبكات المقاطعات الثماني التي يعمل فيها المركز اليوم، تقود كلًّا منها منظمة محلية على الأرض." },
      explore: "اكتشفي الشبكة",
    },
    press: {
      header: { eyebrow: "عملنا", title: "البيانات الصحفية", intro: "مواقفنا من القضايا التي تهمّ المدافعات عن حقوق الإنسان، بكلماتنا نحن." },
      read: "اقرئي البيان ←",
    },
    opportunities: {
      header: { eyebrow: "شاركي معنا", title: "الفرص", intro: "دعوات للشركاء، وإبداء اهتمام، وطرق للعمل مع المركز. تُنشر الفرص الجديدة هنا فور فتحها." },
      express: "أبدي اهتمامك",
      volunteerTitle: "تطوّعي أو تدرّبي مع المركز",
      volunteerText: "اجلبي مهاراتك إلى الحركة. نرحّب بالمتطوعات والمتدربات الراغبات في دعم المدافعات عن حقوق الإنسان.",
      getInTouch: "تواصلي معنا",
    },
    activity: {
      header: { eyebrow: "عملنا", title: "صور الأنشطة", intro: "لحظات من الحركة التُقطت في شبكات مقاطعاتنا: تدريبات ولقاءات وأيام نضال، والعمل اليومي لحماية بعضنا بعضًا." },
    },
    deleted: {
      title: "تم حذف هذا الحساب",
      text: "تم تسجيل خروجك. إذا كنتِ تعتقدين أن هذا خطأ، أو تودّين استعادة الحساب، فتواصلي مع المركز ويمكننا استعادته.",
      contact: "التواصل مع المركز",
      back: "العودة إلى الموقع",
    },
    suspended: {
      title: "حسابك موقوف",
      text: "أوقف المركز وصولك إلى المجتمع مؤقتًا. لا يمكنكِ النشر أو التعليق أو دعم العضوات الأخريات طوال هذه المدة.",
      help: "إذا كنتِ بحاجة إلى مساعدة أو في خطر، فالإبلاغ ما زال متاحًا لكِ. الإيقاف عن المجتمع لا يغلق هذا الباب.",
      report: "الإبلاغ عن انتهاك",
      appeal: "التظلّم لدى المركز",
      back: "العودة إلى الموقع",
    },
    offline: {
      title: "أنتِ غير متصلة بالإنترنت",
      text: "تحتاج هذه الصفحة إلى اتصال لتُفتح. لا تقلقي: أي بلاغ بدأتِه أو أرسلتِه دون اتصال محفوظ بأمان على هذا الجهاز وسيُرسل تلقائيًا عند عودتك إلى الإنترنت.",
      check: "تحققي من اتصالك ثم حاولي مجددًا.",
    },
  },
};
