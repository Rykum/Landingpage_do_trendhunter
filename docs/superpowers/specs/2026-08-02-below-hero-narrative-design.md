# Trend Hunter — Narrativa abaixo da hero

Data: 2026-08-02
Branch: `Pedro_Munhoz`

## Objetivo

Substituir as quatro seções genéricas abaixo da hero por uma narrativa contínua de oito
capítulos, com identidade derivada da hero e orientada à conversão via WhatsApp.

**A hero não é tocada.** `CircularRevealHero.tsx`, `HeroRippleCanvas.tsx`, `hero-ripple.ts`,
`hero-motion.ts`, `LiquidGlassNavbar.tsx` e `GlassSurface.tsx` permanecem intactos. As regras
CSS de hero, navbar, vidro e botões em `globals.css` mantêm valores computados idênticos.

## Estado atual

| Arquivo | Situação |
| --- | --- |
| `app/components/LandingSections.tsx` | Quatro seções, todas com o mesmo fundo radial, duas grades de cards de vidro idênticas e uma lista de três passos. Zero movimento, zero narrativa, zero prova. |
| `app/globals.css` | 527 linhas. Linhas ~373–478 e os *media queries* de seção pertencem às seções antigas e serão removidos. |
| `app/components/site-content.ts` | Copy do produto sem material de demonstração, prova ou objeções. |
| `public/trendhunter.jpeg` | Print de um alerta real entregue no Telegram. Ainda não usado. |

## Leitura visual da hero

A imagem base mostra um caçador encapuzado cercado por olhos luminosos; o cursor revela uma
segunda camada da mesma cena, mais fria e mais detalhada. A metáfora **é** o produto: algo que
observa sem parar e mostra o que não se vê a olho nu.

Três gestos herdados, e nenhum gesto novo inventado:

- **Revelação** — conteúdo entra por máscara, como o círculo do cursor.
- **Vigília** — a íris vira o sistema gráfico da marca. Nenhum ícone genérico em quadrado.
- **Propagação** — a onda que sai do ponteiro vira o fio luminoso que carrega o sinal entre seções.

Regra de temperatura: **a hero é o pico de neon e a página desce a partir dela.** Abaixo da dobra
o fundo escurece de `#070311` para `#050210` e o violeta/magenta passa a ser pontuação emissiva —
um fio, uma borda, um brilho por vez. É assim que a continuidade com a hero acontece sem a página
virar "gradiente roxo de IA".

## Tokens

Centralizados em `:root` no `globals.css`. Nenhum valor literal repetido nas seções.

| Token | Valor | Origem |
| --- | --- | --- |
| `--night` | `#050210` | um passo abaixo do `#070311` da hero |
| `--surface` | `#0b0620` | já existe |
| `--surface-2` | `#100827` | material do alerta |
| `--ink`, `--ink-dim` | já existem | — |
| `--ink-faint` | `rgb(247 245 255 / 42%)` | rótulos e legendas |
| `--accent` | `#8959ff` | já existe |
| `--signal-hot` | `#ff2f9c` | magenta das íris da hero |
| `--signal-cool` | `#4fc8ff` | azul da camada revelada |
| `--hairline` | `rgb(255 255 255 / 10%)` | fios do dossiê |
| `--hairline-strong` | `rgb(255 255 255 / 18%)` | divisores editoriais |
| `--step-mega` | `clamp(3rem, 11vw, 9rem)` | CTA final e numerais |
| `--step-quote` | `clamp(1.5rem, 3vw, 2.4rem)` | objeções |
| `--step-label` | `0.78rem` | igual ao eyebrow existente |
| `--rail` | `max(5vw, calc((100vw - 76rem) / 2))` | goteira comum |
| `--rhythm` | `clamp(5rem, 12vh, 9rem)` | respiro vertical |
| `--ease-signal` | `cubic-bezier(0.22, 0.61, 0.36, 1)` | traduz o *lerp* 0.13–0.16 da hero |
| `--dur-fast` / `--dur-mid` / `--dur-slow` | `160ms` / `420ms` / `900ms` | `160ms` já é o padrão da hero |

## Conteúdo real disponível

Confirmado e utilizável. Nada além disto entra na página como fato.

**Do print `public/trendhunter.jpeg`** — alerta real, canal "Vamp", 13:04:

```
🔥 Novo vídeo em ascensão!
📱 Plataforma: youtube
🎯 Score: 48/100
⏰ Publicado: 19 horas atrás
👁 222.6K · ❤️ 11.7K · 💬 148
📌 POV: Mundo Invertido
#foryou #memes #humor #fyp #robloxanimation #shorts
```

Mais um card de preview com link, fonte (YouTube), título do vídeo e thumbnail.

**Do produto** (`trend-hunter-seven.vercel.app`): score 0–100; velocidade de crescimento;
monitoramento de TikTok, Instagram, YouTube, catálogos/lojas e sites/canais especializados;
entrega em canal configurável; quatro frentes (viral, preço, informação, automação).

**Cliente:** Fractus.Vamp (`https://fractusvamp.vercel.app`), citada com nome e link.
**Condição de publicação:** só vai ao ar com autorização dela registrada. Enquanto não houver,
o campo fica `null` em `site-content.ts` e a linha inteira não renderiza.

**Não disponível — fica `null` com `TODO`, sem renderizar** (mesmo padrão já usado para
`CONTACT.telegram`): número de clientes, depoimento textual, preço, tempo médio de detecção,
link público do canal do Telegram.

## Narrativa e sequência

| # | Seção | Pergunta do visitante | Função de conversão |
| --- | --- | --- | --- |
| 0 | A vigília | Por que continuar? | Curiosidade e respiro |
| 1 | O ruído | Qual é o problema? | Tornar sensível o custo do atraso |
| 2 | O alerta | Como funciona? | Desejo — mostrar a entrega real |
| 3 | Quatro olhos abertos | O que é diferente? | Valor por interação |
| 4 | A rota do sinal | Como chega até mim? | Clareza de processo |
| 5 | Dossiê | Posso confiar? | Credibilidade |
| 6 | O que você está pensando | E as minhas dúvidas? | Remover atrito |
| 7 | Chega de descobrir depois | O que faço agora? | Ação |

Enquadramento por seção, nunca repetido em vizinhas: fixo → disperso → pinado → radial →
horizontal → chapado → editorial → imersivo.

### 0 · A vigília — transição

Altura ~60svh. Fundo em gradiente de `#070311` (fim da hero) para `--night`. Um fio vertical de
1px alinhado ao `--rail` esquerdo, percorrido por um ponto luminoso que desce conforme o scroll.
Frase de posicionamento única em tipo editorial, revelada por máscara. Sem CTA, sem card.

Copy nova: **"A internet não para quando você fecha o app."** / apoio: *"Alguma coisa precisa
continuar olhando."*

### 1 · O ruído — problema

Título em `position: sticky` na coluna esquerda; campo de conteúdo na direita ocupando ~2/3.

Os quatro itens de `PROBLEM.before` nascem dispersos — deslocamento e rotação leve, opacidade
baixa — e **convergem para uma coluna alinhada** conforme o scroll. Cada estilhaço revela sua
contraparte de `PROBLEM.after` na chegada. O pareamento é 1:1 e exige reordenar `after` no
`site-content.ts` (mudança de ordem, não de texto):

| Hoje | Com o Trend Hunter |
| --- | --- |
| Horas de scroll manual atrás do que já está rodando. | O alerta chega pronto, sem você procurar. |
| A trend aparece no seu feed quando já morreu. | Chega na hora em que ainda dá para agir. |
| O preço que você esperava já voltou a subir. | Roda 24/7, mesmo quando você não está olhando. |
| O concorrente publicou primeiro e levou o alcance. | Vem explicado: o que aconteceu e por que importa. |

A dispersão é determinística (função pura semeada pelo índice), então servidor, cliente e teste
produzem a mesma posição inicial. Mobile: sem dispersão — pares empilhados com revelação
escalonada. Movimento reduzido: estado final direto.

### 2 · O alerta — demonstração, peça central

Única seção **pinada** da página (pin múltiplo vira sequestro de scroll). Três estágios com
`scrub`:

1. **O critério** — o nicho que a cliente acompanha: humor, memes, POV.
2. **A varredura** — as plataformas monitoradas, percorridas por um fio de luz. 24/7. Nenhum
   número inventado nesta etapa.
3. **O alerta** — `AlertCard` se monta linha por linha, na ordem exata do Telegram.

`AlertCard` é material **distinto do vidro**: fundo `--surface-2`, borda esquerda luminosa de 2px
(ecoa a barra do card de preview do Telegram), contorno em `--hairline`, raio 16px contra os 28/36
do vidro. O score 48/100 vira um medidor em arco — é dado real, não enfeite.

Legenda ancorando a veracidade: *"Alerta real enviado no canal de um cliente · 13:04"* e link para
o print original (`/trendhunter.jpeg`, em `<a>` com `target="_blank"`).

Desktop ≥1024px: pin + scrub. Abaixo disso: sem pin, três blocos empilhados que revelam ao entrar
na viewport. O alerta completo existe no DOM desde o primeiro render — a animação só move
`opacity` e `transform` de linhas já presentes.

### 3 · Quatro olhos abertos — recursos

Composição orbital assimétrica, não grade. Íris em SVG deslocada à esquerda (~40% da largura),
construída com a paleta da hero. Os quatro pilares à direita em degraus — deslocamentos
horizontais e alturas distintas — ligados à íris por linhas SVG curvas finas.

**Todo o conteúdo fica visível o tempo todo.** Hover/foco em um pilar acende a linha
correspondente e a íris orienta a pupila naquela direção. É ênfase, não `tablist`: nada é
escondido, nada depende de interação para ser lido, e a navegação por teclado é a natural do
documento. Autoavanço lento do destaque até a primeira interação do usuário; desligado sob
movimento reduzido.

Mobile: íris vira uma marca pequena no topo; pilares em sequência vertical com hairlines.

### 4 · A rota do sinal — processo

Entrada → Processamento → Resultado, com os três passos de `HOW`. Desktop: trilha horizontal, as
estações ligadas por uma linha que se preenche por `scaleX` conforme o scroll. Numerais 01/02/03
em `--step-mega` a ~7% de opacidade atrás de cada estação. Mobile: linha vertical à esquerda que
se preenche, estações empilhadas. Sem pin. Usa `animation-timeline: view()` nativo onde houver
suporte, GSAP como preenchimento.

### 5 · Dossiê — prova

Quebra deliberada de material: fundo chapado `--night`, **sem vidro, sem blur, sem gradiente
radial, sem neon**. Fios de 1px, rótulos em caixa alta pequena, números com
`font-variant-numeric: tabular-nums`. Estética de arquivo técnico.

Linhas do dossiê, todas verificáveis:

| Campo | Conteúdo |
| --- | --- |
| Fontes monitoradas | TikTok, Instagram, YouTube, catálogos e lojas, sites e canais especializados |
| O que cada alerta carrega | plataforma, score 0–100, tempo desde a publicação, audiência, tema, hashtags, link direto |
| Entrega | canal do Telegram configurável |
| Frequência | 24/7 |
| Em operação com | Fractus.Vamp — com link, condicionado à autorização |
| Evidência | o print do alerta real |

Campos `null` (clientes, depoimento, tempo médio) não renderizam nenhuma marcação.

### 6 · O que você está pensando — objeções

Editorial em duas colunas separadas por hairline: objeção em `--step-quote` peso 600 à esquerda,
resposta em `--ink-dim` à direita. Revelação escalonada por máscara. Mobile: empilha, hairline
entre pares.

Objeções e respostas — nenhuma promete o que não está confirmado:

| Objeção | Resposta |
| --- | --- |
| "Vou ter que aprender mais uma ferramenta?" | Não há painel para aprender. O alerta chega no Telegram, onde você já está. |
| "Serve para o meu nicho?" | O critério é seu. Nicho, concorrente, produto ou tema — a varredura segue o que você definir. |
| "E o que eu faço com o alerta?" | Ele já chega explicado: o que aconteceu, por que subiu e o link direto para a fonte. |
| "Só serve para vídeo viral?" | Não. A mesma varredura acompanha preço, estoque, cupom e informação sob medida. |
| "Quanto custa?" | `null` — não renderiza até haver preço definido. |

### 7 · Chega de descobrir depois — CTA final

Full-bleed, ~90svh, sem card. Tipografia monumental em `--step-mega` com o texto de `FINAL_CTA`.
Atrás, uma única íris grande em SVG respirando lentamente (8s, `scale` e `opacity`) — o motivo da
hero reaparece com peso zero de imagem. Um botão primário para o WhatsApp; a ação secundária é um
link de texto discreto para o app. Linha curta de reforço de confiança abaixo. O fundo escurece
até `--night` puro e entrega no rodapé.

Rodapé minimalista: marca, links de navegação, WhatsApp, ano. Telegram condicional ao `null`.

## Arquitetura

```
site-content.ts              copy + links (dados puros, zero DOM)   [estendido]
motion/scroll-motion.ts      funções puras: progresso → estado      [novo]
motion/useGsap.ts            carga lazy do GSAP + gate de motion    [novo]
sections/SignalWatch.tsx     0 · transição
sections/NoiseField.tsx      1 · problema
sections/AlertCard.tsx       peça do alerta (reutilizável)
sections/AlertShowcase.tsx   2 · demonstração (consome AlertCard)
sections/PillarOrbit.tsx     3 · recursos
sections/SignalRoute.tsx     4 · processo
sections/Dossier.tsx         5 · prova
sections/Objections.tsx      6 · objeções
sections/FinalCall.tsx       7 · CTA
sections/SiteFooter.tsx      rodapé
LandingSections.tsx          composição apenas
```

Os componentes de seção ganham a pasta `app/components/sections/` porque onze arquivos novos no
diretório plano atual o tornariam ilegível. Testes continuam colocados ao lado de cada arquivo,
como no resto do projeto.

CSS: `globals.css` mantém reset, tokens, tipografia base, vidro, botões, navbar e hero. As regras
das seções antigas saem e um `app/styles/sections.css` recebe as novas. Assim o CSS da hero não é
editado em nenhum momento.

A declaração de camadas vira `@layer reset, page, sections;` e o `@import "./styles/sections.css";`
vem logo depois — a especificação permite `@import` após uma declaração `@layer`, e o
`@tailwindcss/postcss` já resolve o `@import` no build. O arquivo importado envolve tudo em
`@layer sections`, que fica acima de `page` na cascata e nunca disputa especificidade com a hero.

### `scroll-motion.ts` — funções puras, com teste

| Função | Contrato |
| --- | --- |
| `clamp01(n)` | limita a 0–1 |
| `stageProgress(p, stages)` | `{ index, local }` — divide 0–1 em estágios (usado pelo alerta) |
| `scatterOffset(seed, i)` | `{ x, y, rotate }` determinístico — posição inicial do estilhaço |
| `stagger(i, total, p)` | 0–1 por item, com sobreposição fixa |

### `useGsap.ts` — contrato

Importa `gsap` e `ScrollTrigger` dinamicamente, só no cliente, e **só quando**
`prefers-reduced-motion` não estiver ativo. Registra o plugin uma vez. Devolve `null` até carregar,
e todo consumidor deve renderizar o estado final quando receber `null` — nunca um estado vazio.
Limpeza por `gsap.context().revert()` no desmonte. Configurações condicionais de viewport via
`gsap.matchMedia()`; o pin da seção 2 existe apenas em `≥1024px`.

## Desempenho

- **Nenhum WebGL novo abaixo da dobra.** A hero já mantém um contexto GL vivo; um segundo custaria
  memória e arriscaria perda de contexto em mobile. Tudo abaixo é DOM e SVG.
- Toda animação em `transform` e `opacity`. Nada de `width`, `top`, `filter` animados.
- GSAP (~34kb gzip com ScrollTrigger) entra por `import()` dinâmico, fora do caminho crítico, e
  nunca é baixado sob movimento reduzido.
- Zero imagem nova. O print já está em `public/`; é aberto sob demanda em nova aba, não embutido na
  composição. As íris são SVG inline.
- Sem `layout shift`: cada seção reserva sua altura antes de qualquer animação.

## Acessibilidade

- Todo o conteúdo nasce no DOM em ordem de leitura. Animação nunca é pré-requisito para ler, e
  nenhum texto começa em `display: none`.
- Sem `tablist`, sem acordeão, sem conteúdo atrás de interação — a decisão da seção 3 elimina a
  categoria inteira de problema.
- `prefers-reduced-motion` desliga scrub, pin, autoavanço e a respiração da íris; a página exibe
  todos os estados finais.
- Foco visível com o acento da marca em todo elemento interativo; áreas de toque ≥44px.
- Contraste verificado em cada superfície nova, com `--ink-dim` (68%) como piso para corpo de texto.
- Nenhuma informação transmitida apenas por cor: o contraste "hoje × com o Trend Hunter" carrega
  rótulo textual, não só a cor do marcador.
- Hierarquia semântica: `h2` por seção, `h3` para itens, `section` com `aria-labelledby`.

## Testes

Cada seção ganha `.test.tsx` verificando conteúdo e semântica no estado estático — em jsdom o
`useGsap` não carrega, o que exercita exatamente o caminho de movimento reduzido e prova que o
conteúdo é legível sem animação. `scroll-motion.test.ts` cobre as quatro funções puras.
`LandingSections.test.tsx` é reescrito para a nova composição.

## Fora de escopo

Preço, autenticação, integração com a API do Trend Hunter, i18n, tema claro e qualquer alteração
na hero, no navbar ou no `GlassSurface`.
