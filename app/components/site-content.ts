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
      "Vem explicado: o que aconteceu e por que importa.",
      "Chega na hora em que ainda dá para agir.",
      "Roda 24/7, mesmo quando você não está olhando.",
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

export const FINAL_CTA = {
  title: "Chega de descobrir depois.",
  body: "Fale com a gente e configure o seu monitoramento hoje.",
  whatsappLabel: "Falar no WhatsApp",
  telegramLabel: "Entrar no canal do Telegram",
} as const;
