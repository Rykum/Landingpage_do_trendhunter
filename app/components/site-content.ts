export const BRAND = {
  name: "TREND HUNTER",
  nav: [
    { label: "Problema", href: "#problema" },
    { label: "Recursos", href: "#recursos" },
    { label: "Como funciona", href: "#como" },
  ],
  ctaLabel: "Falar agora",
} as const;

export const CONTACT = {
  whatsapp: "https://wa.me/5545999785734",
  // TODO: trocar este null pelo link real do canal do Telegram quando ele existir.
  // Enquanto for null, o botão de Telegram simplesmente não é renderizado.
  telegram: null as string | null,
  app: "https://trend-hunter-seven.vercel.app",
} as const;

export const HERO = {
  eyebrow: "Monitoramento com IA · 24/7",
  title: "Pare de correr atrás da informação.",
  subtitle: "Deixe ela chegar até você.",
  support:
    "IA que vasculha a internet 24 horas por dia, filtra pelo seu critério e te avisa com a análise pronta.",
  primaryCta: "Falar no WhatsApp",
  secondaryCta: "Ver o Trend Hunter",
} as const;

export const PROBLEM = {
  eyebrow: "O problema",
  title: "Você não perde por falta de informação. Perde por chegar depois.",
  before: {
    title: "Hoje",
    items: [
      "Horas de scroll manual atrás do que já está rodando.",
      "A trend aparece no seu feed quando já morreu.",
      "O preço que você esperava já voltou a subir.",
      "O concorrente publicou primeiro e levou o alcance.",
    ],
  },
  after: {
    title: "Com o Trend Hunter",
    items: [
      "O alerta chega pronto, sem você procurar.",
      "Chega na hora em que ainda dá para agir.",
      "Roda 24/7, mesmo quando você não está olhando.",
      "Vem explicado: o que aconteceu e por que importa.",
    ],
  },
} as const;

export const PILLARS = {
  eyebrow: "Recursos",
  title: "Quatro frentes, um único alerta.",
  items: [
    {
      title: "Conteúdo viral",
      body: "TikTok, Instagram e YouTube monitorados em tempo real. Você recebe as métricas de performance e a análise de por que aquilo performou.",
    },
    {
      title: "Preços e concorrência",
      body: "Produtos e concorrentes sob observação. Queda de preço, volta de estoque e cupom novo viram alerta no instante em que acontecem.",
    },
    {
      title: "Informação sob medida",
      body: "Notícias e atualizações resumidas pelo seu critério. Só o que importa para você, sem o ruído do resto da internet.",
    },
    {
      title: "Automação de tarefas",
      body: "O trabalho repetitivo sai da sua mão: a IA coleta, organiza, publica e te reporta o resultado.",
    },
  ],
} as const;

export const HOW = {
  eyebrow: "Como funciona",
  title: "Três passos e você para de procurar.",
  steps: [
    {
      number: "01",
      title: "Você define o critério",
      body: "Diga o que quer acompanhar: um nicho, um concorrente, um produto, um tema.",
    },
    {
      number: "02",
      title: "A IA vasculha 24/7",
      body: "O monitoramento roda sem pausa em várias fontes ao mesmo tempo, filtrando pelo que você pediu.",
    },
    {
      number: "03",
      title: "O alerta chega explicado",
      body: "Você recebe o achado com a análise junto — o que é, por que subiu e o que dá para fazer com isso.",
    },
  ],
} as const;

export const TRANSITION = {
  line: "A internet não para quando você fecha o app.",
  support: "Alguma coisa precisa continuar olhando.",
} as const;

export const ALERT = {
  eyebrow: "A entrega",
  title: "É assim que o achado chega até você.",
  stages: [
    {
      label: "Você define",
      title: "O critério é seu",
      body: "Humor, memes, POV — o nicho que a criadora acompanha. Podia ser um concorrente, um produto ou um tema.",
    },
    {
      label: "A IA varre",
      title: "Sem pausa, em várias fontes",
      body: "TikTok, Instagram, YouTube, catálogos e sites especializados, filtrados pelo que você pediu.",
    },
    {
      label: "Você recebe",
      title: "O alerta chega explicado",
      body: "No canal do Telegram, com o link direto e o contexto junto.",
    },
  ],
  sources: [
    "TikTok",
    "Instagram",
    "YouTube",
    "Catálogos e lojas",
    "Sites e canais",
  ],
  /*
   * Alerta real entregue no canal de um cliente, transcrito do print em
   * public/trendhunter.jpeg. Nenhum valor aqui é ilustrativo — se algum dado
   * precisar mudar, o print precisa mudar junto.
   */
  sample: {
    headline: "Novo vídeo em ascensão!",
    platformLabel: "Plataforma",
    platform: "YouTube",
    scoreLabel: "Score",
    score: 48,
    scoreMax: 100,
    publishedLabel: "Publicado",
    published: "19 horas atrás",
    metrics: [
      { label: "Visualizações", value: "222.6K" },
      { label: "Curtidas", value: "11.7K" },
      { label: "Comentários", value: "148" },
    ],
    topicLabel: "Tema",
    topic: "POV: Mundo Invertido",
    tags: [
      "#foryou",
      "#memes",
      "#humor",
      "#fyp",
      "#robloxanimation",
      "#shorts",
    ],
    // Sem campo de horário: em public/trendhunter.jpeg, 13:04 é o timestamp
    // da mensagem de preview ACIMA do alerta, não do próprio balão do
    // alerta — o timestamp real está fora do enquadramento do print. Numa
    // branch cuja regra é "nada sem verificação", o card não mostra um
    // horário que não temos como comprovar.
    caption: "Alerta real enviado no canal de um cliente.",
    proofHref: "/trendhunter.jpeg",
    proofLabel: "Ver o print original",
  },
} as const;

export const PROOF = {
  eyebrow: "Dossiê",
  title: "O que dá para conferir antes de falar com a gente.",
  entries: [
    {
      label: "Fontes monitoradas",
      value:
        "TikTok, Instagram, YouTube, catálogos e lojas, sites e canais especializados.",
    },
    {
      label: "O que cada alerta carrega",
      value:
        "Plataforma, score de 0 a 100, tempo desde a publicação, audiência, tema, hashtags e link direto.",
    },
    { label: "Entrega", value: "Canal do Telegram configurável." },
    { label: "Frequência", value: "24 horas por dia, 7 dias por semana." },
  ],
  // Uso do nome autorizado pela criadora. Se a autorização cair, este campo
  // volta a null e a linha inteira deixa de renderizar.
  client: {
    label: "Em operação com",
    name: "Fractus.Vamp",
    href: "https://fractusvamp.vercel.app",
  } as { label: string; name: string; href: string } | null,
  // TODO: preencher quando houver número auditável de clientes ativos.
  clientCount: null as string | null,
  // TODO: preencher com depoimento textual autorizado (nome + citação).
  testimonial: null as { name: string; quote: string } | null,
} as const;

export const OBJECTIONS = {
  eyebrow: "Antes de você perguntar",
  title: "O que você provavelmente está pensando agora.",
  items: [
    {
      question: "Vou ter que aprender mais uma ferramenta?",
      answer:
        "Não existe painel para aprender. O alerta chega no Telegram, no mesmo lugar onde você já conversa todo dia.",
    },
    {
      question: "Serve para o meu nicho?",
      answer:
        "O critério é seu. Nicho, concorrente, produto ou tema — a varredura segue o que você definir, não uma lista pronta.",
    },
    {
      question: "E o que eu faço quando o alerta chega?",
      answer:
        "Ele já vem com o contexto: o que aconteceu, as métricas daquele momento e o link direto para a fonte. A decisão leva segundos.",
    },
    {
      question: "Só serve para vídeo viral?",
      answer:
        "Não. A mesma varredura acompanha queda de preço, volta de estoque, cupom novo e informação sob medida.",
    },
  ],
  // TODO: preencher quando houver preço definido. Enquanto for null, a
  // objeção de custo não é renderizada.
  pricing: null as { question: string; answer: string } | null,
} as const;

export const FOOTER = {
  tagline: "Monitoramento com IA, 24 horas por dia.",
  navLabel: "Rodapé",
} as const;

export const FINAL_CTA = {
  title: "Chega de descobrir depois.",
  body: "Fale com a gente e configure o seu monitoramento hoje.",
  whatsappLabel: "Falar no WhatsApp",
  telegramLabel: "Entrar no canal do Telegram",
  reassurance: "Conversa direta no WhatsApp. Sem cadastro, sem instalação.",
  secondaryLabel: "Ver o Trend Hunter",
} as const;
