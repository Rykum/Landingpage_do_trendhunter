# Trend Hunter — Landing com Liquid Glass e Hero Ondulante

Data: 2026-08-02
Branch: `Pedro_Munhoz`

## Objetivo

Transformar a landing atual (marca placeholder "LUMEN", copy de estúdio de design) na
página de anúncio do **Trend Hunter** — produto de monitoramento da internet com IA
(https://trend-hunter-seven.vercel.app).

Três frentes técnicas:

1. Substituir o efeito de vidro simplificado por refração fisicamente fundamentada,
   seguindo a técnica descrita em https://kube.io/blog/liquid-glass-css-svg.
2. Adicionar ao hero uma esteira contínua de ondulação que segue o ponteiro.
3. Estabelecer tipografia própria (Inter Variable) e reescrever todas as seções com
   a mensagem do produto.

## Estado atual

| Arquivo | Situação |
| --- | --- |
| `app/components/liquid-glass.ts` | Campo de deslocamento é bisel linear (smoothstep na distância da borda). Sem curva squircle, sem especular, sem Snell. |
| `app/components/LiquidGlassNavbar.tsx` | Única consumidora do vidro. Geração do mapa e injeção do `<filter>` acopladas ao componente. Marca "LUMEN". |
| `app/components/CircularRevealHero.tsx` | Reveal circular por máscara radial CSS, com easing por `requestAnimationFrame`. Sem texto, sem CTA, sem ondulação. |
| `app/components/LandingSections.tsx` | Copy placeholder de estúdio sensorial. Nada do produto. |
| `app/globals.css` | Vanilla CSS em `@layer`. Tipografia: `system-ui`. Tailwind 4 instalado mas não usado. |
| `public/hero-base.jpg` | 9,1 MB |
| `public/hero-reveal.jpg` | 11,4 MB |

Stack: Next 16 sobre `vinext` (Cloudflare Workers), React 19, Vitest + Testing Library,
Drizzle (não usado nesta entrega).

## Decisões tomadas

| Decisão | Escolha |
| --- | --- |
| Marca | A página vira Trend Hunter. "LUMEN" sai por completo. |
| Fidelidade do vidro | Refração real (Chromium) com fallback de blur em camadas nos demais navegadores. |
| Ondulação | Esteira contínua que segue o ponteiro e decai atrás do movimento. |
| Tipografia | Inter Variable self-hosted, tratada em registro display/texto ao estilo San Francisco. |
| Hero | Painel de vidro com headline, subtexto e CTA sobre a ondulação. |
| Conversão | WhatsApp `https://wa.me/5545999785734`. Telegram fica como TODO explícito. |
| Preço | Sem seção de preço nesta entrega. |
| Imagens | Converter para WebP com sharp. Originais `.jpg` preservados. |

## Arquitetura

### Módulos e fronteiras

```
site-content.ts        copy + links          (dados puros, zero DOM)
liquid-glass.ts        geometria e óptica    (funções puras + geração de canvas)
hero-ripple.ts         estado das ondas      (funções puras, sem WebGL)
GlassSurface.tsx       superfície de vidro   (consome liquid-glass.ts)
HeroRippleCanvas.tsx   renderizador WebGL    (consome hero-ripple.ts)
CircularRevealHero.tsx hero                  (consome GlassSurface + HeroRippleCanvas)
LandingSections.tsx    seções                (consome GlassSurface + site-content)
LiquidGlassNavbar.tsx  navegação             (consome GlassSurface + site-content)
```

Cada módulo puro é testável sem DOM. Os componentes só orquestram.

### Componente 1 — Motor de vidro (`liquid-glass.ts`, reescrita)

Substitui o bisel linear por refração derivada de Snell.

**Superfície.** Squircle convexa, o perfil que a Apple usa por manter transição suave
quando a forma é esticada:

```
convexSquircle(x) = (1 - (1 - x)^4)^(1/4)     x ∈ [0, 1]
```

`x` é a distância normalizada da borda para dentro, saturando em `1` no limite do bisel.

**Distância e direção.** SDF de retângulo arredondado:

```
q = abs(p) - halfSize + radius
sdf = length(max(q, 0)) + min(max(q.x, q.y), 0) - radius
```

A direção do deslocamento é o gradiente do SDF, obtido numericamente com passo `delta`
em cada eixo. Isso funciona igual em cantos e em arestas retas, ao contrário da lógica
atual de `Math.min(left, right, top, bottom)`.

**Magnitude por Snell.** A normal vem da derivada numérica da superfície:

```
derivative = (f(t + delta) - f(t - delta)) / (2 * delta)
theta1     = atan(derivative)
theta2     = asin(sin(theta1) / IOR)          IOR = 1.5
magnitude  = tan(theta1 - theta2)
```

Como a magnitude depende só de `t`, é pré-computada uma vez em uma LUT de 128 amostras
e consultada por pixel — a rotação em torno de z é feita aplicando a direção do SDF.

**Codificação.** Convenção do artigo, 128 é neutro:

```
R = 128 + dx * 127     G = 128 + dy * 127     B = 128     A = 255
```

O `scale` do `feDisplacementMap` recebe o deslocamento máximo em pixels, calculado
durante a geração.

**Mapa especular.** Segundo canvas. A intensidade é `pow(max(0, dot(normal, light)), p)`
com direção de luz fixa em ~135° e expoente `p` controlando a dureza do brilho. Sai como
branco com alfa variável.

**Cadeia de filtro.**

```xml
<filter id="{id}" colorInterpolationFilters="sRGB">
  <feImage href="{displacementMap}" result="dmap" />
  <feDisplacementMap in="SourceGraphic" in2="dmap" scale="{scale}"
                     xChannelSelector="R" yChannelSelector="G" result="refracted" />
  <feGaussianBlur in="refracted" stdDeviation="{blur}" result="blurred" />
  <feImage href="{specularMap}" result="spec" />
  <feBlend in="blurred" in2="spec" mode="screen" />
</filter>
```

**Aberração cromática.** Apenas no painel do hero. Três passadas de `feDisplacementMap`
com escalas `scale * 1.08`, `scale`, `scale * 0.92`, isoladas por `feColorMatrix` em R,
G e B e recombinadas com `feBlend mode="screen"`. Triplica o custo do filtro, por isso
fica restrita a um único elemento.

**Fallback.** Quando `CSS.supports('backdrop-filter', 'url(#id)')` é falso, a superfície
usa `backdrop-filter: blur() saturate()` mais uma borda de luz interna via `box-shadow`
e um gradiente de topo. Sem distorção, mas visualmente coerente.

### Componente 2 — Superfície reutilizável (`GlassSurface.tsx`, novo)

Hoje a geração de mapa vive dentro do navbar. Extrair é pré-requisito para que hero,
navbar e cards compartilhem o efeito.

Responsabilidades: medir o elemento via `ResizeObserver`, gerar os dois mapas em
`requestAnimationFrame`, injetar o `<filter>` com id único, e aplicar a classe de
refração ou de fallback.

Props: `as` (elemento renderizado), `radius` e `bezel` em pixels CSS, `blur` em pixels
de `stdDeviation`, `chromatic` (default `false`), `className`, `children`.

Invariante: o consumidor nunca toca em SVG, canvas ou detecção de suporte.

### Componente 3 — Estado das ondas (`hero-ripple.ts`, novo)

Funções puras, sem WebGL nem DOM, para que a matemática da esteira seja testável.

Estrutura: ring buffer de tamanho fixo `MAX_SOURCES = 12`. Cada fonte guarda
`{ x, y, birth, strength }`.

`spawnDistance = 14px`: uma nova fonte nasce quando o ponteiro acumula essa distância
desde a última. Isso desacopla a densidade de ondas da taxa de eventos do ponteiro.

`strength` é proporcional à velocidade do ponteiro, saturada em 1 — mover rápido gera
ondas mais fortes.

Ao encher o buffer, a fonte mais antiga é sobrescrita.

Exportações: `createRippleState`, `advanceRipples(state, x, y, now)`,
`rippleAmplitude(distance, age)` e as constantes consumidas pelo shader. Valores
iniciais, em unidades de UV normalizada e segundos:

| Constante | Valor | Papel |
| --- | --- | --- |
| `FREQ` | `62.0` | Espaçamento entre as cristas |
| `SPEED` | `7.5` | Velocidade de propagação da onda |
| `FALLOFF` | `9.0` | Queda da amplitude com a distância da fonte |
| `DECAY` | `2.2` | Queda da amplitude com a idade da fonte |
| `AMPLITUDE` | `0.010` | Deslocamento máximo de UV |

São parâmetros de ajuste visual: a implementação deve deixá-los em constantes nomeadas
no topo do módulo, não espalhados pelo shader.

### Componente 4 — Renderizador (`HeroRippleCanvas.tsx`, novo)

WebGL1 (`webgl` com fallback para `experimental-webgl`), sem dependências externas.

Duas texturas: `hero-base.webp` e `hero-reveal.webp`. Uniforms: array de fontes,
posição do cursor, raio do reveal, tempo.

Fragment shader, por fonte de onda:

```glsl
wave = sin(dist * FREQ - age * SPEED)
     * exp(-dist * FALLOFF)
     * exp(-age * DECAY)
     * strength
```

O gradiente da soma das ondas desloca a UV antes da amostragem. O reveal circular entra
no mesmo shader como `mix(base, reveal, smoothstep(radius, radius - feather, distCursor))`,
com `radius = 180px` e `feather = 54px` — os mesmos valores da máscara CSS atual
(`OPEN_RADIUS` e a primeira parada do gradiente radial), reproduzindo o visual de hoje
mas já refratado pela ondulação.

Ao perder o ponteiro, as fontes decaem naturalmente e o loop de animação para quando a
amplitude total cai abaixo do epsilon — sem `requestAnimationFrame` ocioso.

**Por que WebGL.** `feTurbulence` produz ruído global; não há como ancorá-lo no cursor
nem fazer decair atrás do rastro. Um mapa de deslocamento redesenhado por canvas exigiria
`toDataURL` a cada quadro, custo proibitivo. WebGL é a única via para a esteira contínua.

### Componente 5 — Hero (`CircularRevealHero.tsx`, alteração)

Passa a compor: camadas CSS de reveal (agora fallback), `HeroRippleCanvas` e um
`GlassSurface` com a copy.

Regra de montagem do canvas: só quando WebGL está disponível **e**
`prefers-reduced-motion` não está ativo. Caso contrário o canvas não monta e as camadas
CSS atuais continuam operando exatamente como hoje — inclusive em jsdom, o que preserva
os testes existentes de `CircularRevealHero.test.tsx` e `hero-motion.test.ts`.

Quando o canvas assume, as camadas CSS ficam ocultas por atributo `data-` no elemento
raiz do hero.

O `cursor: crosshair` sai; o painel de vidro precisa de cursor normal sobre os CTAs.

### Componente 6 — Conteúdo (`site-content.ts`, novo)

Copy e links em um só lugar. Motivação direta: o link do Telegram ainda não existe e
precisa de um ponto único de troca.

```ts
export const CONTACT = {
  whatsapp: "https://wa.me/5545999785734",
  // TODO: substituir pelo link real do canal do Telegram
  telegram: null as string | null,
  app: "https://trend-hunter-seven.vercel.app",
};
```

Quando `telegram` é `null`, o botão correspondente não é renderizado — a página nunca
mostra um CTA morto.

## Tipografia

Inter Variable self-hosted em `public/fonts/inter-latin-wght-normal.woff2` (48 KB, o
subset latino cobre os acentos do português). Carregada por `@font-face` com
`font-display: swap` e `<link rel="preload">` no layout.

Dois registros:

| Registro | Peso | Tracking | Tamanho |
| --- | --- | --- | --- |
| Display | 600–700 | `-0.03em` | `clamp(2.6rem, 6vw, 5.5rem)` |
| Subtítulo | 500 | `-0.015em` | `clamp(1.1rem, 2vw, 1.5rem)` |
| Texto | 400–450 | `0` | `1rem`, altura 1.6, máx. 62ch |

O tracking negativo nos títulos é o que produz a leitura "San Francisco". Métricas nos
cards usam `font-variant-numeric: tabular-nums`.

## Conteúdo das seções

Idioma: português do Brasil.

**Navbar** — `TREND HUNTER` · Problema · Recursos · Como funciona · **Falar agora**

**Hero** (painel de vidro sobre a ondulação)

- Sobretítulo: `Monitoramento com IA · 24/7`
- Título: **Pare de correr atrás da informação.**
- Subtítulo: Deixe ela chegar até você.
- Apoio: IA que vasculha a internet 24 horas por dia, filtra pelo seu critério e te avisa
  com a análise pronta.
- CTAs: `Falar no WhatsApp` (primário) · `Ver o Trend Hunter →` (secundário, para o app)

**#problema — O problema → a virada.** Duas colunas de vidro em contraste.

- *Hoje*: horas de scroll manual; a trend aparece quando já morreu; o preço já voltou a
  subir quando você viu.
- *Com o Trend Hunter*: o alerta chega pronto; vem explicado; chega na hora que importa.

**#recursos — Os 4 pilares.** Quatro cards de vidro.

1. **Conteúdo viral** — TikTok, Instagram e YouTube. Métricas de performance e a análise
   de *por que* aquilo performou.
2. **Preços e concorrência** — queda de preço, volta de estoque, cupom novo.
3. **Informação sob medida** — resumo do que importa pelo seu critério, sem ruído.
4. **Automação de tarefas** — coleta, organiza, publica e reporta o resultado.

**#como — Como funciona.** Três passos.

- `01` Você define o critério
- `02` A IA vasculha a internet 24/7
- `03` O alerta chega explicado

**#contato — CTA final.** "Chega de descobrir depois." → botão de WhatsApp. Botão de
Telegram só aparece quando o link for preenchido.

## Imagens

`scripts/optimize-hero-images.mjs`, usando o `sharp` já presente em `node_modules`:
redimensiona para 2560px de largura e converte para WebP com qualidade 82. Expectativa
de 20,5 MB para cerca de 1 MB somados.

Os `.jpg` originais permanecem no repositório e deixam de ser referenciados. A remoção
fica registrada como pendência separada, fora do escopo desta entrega.

## Testes

Módulos puros, teste antes da implementação:

- `liquid-glass.test.ts` — `convexSquircle` nos limites (0 → 0, 1 → 1, monotônica);
  SDF de retângulo arredondado com sinal correto dentro, fora e no canto; magnitude de
  Snell nula em incidência normal e crescente com a inclinação; codificação de canal
  saturando em 1 e 255; dimensão do mapa respeitando o teto de largura.
- `hero-ripple.test.ts` — nenhuma fonte nasce abaixo de `spawnDistance`; nasce exatamente
  uma ao cruzá-la; `strength` cresce com a velocidade e satura em 1; amplitude decai
  monotonicamente com a idade; buffer cheio sobrescreve a fonte mais antiga.

Componentes:

- `GlassSurface.test.tsx` — injeta o filtro quando há suporte; aplica classe de fallback
  quando não há; não quebra sem `ResizeObserver`.
- `CircularRevealHero.test.tsx` — estendido: painel de vidro renderiza título e CTAs; o
  canvas não monta em jsdom; o comportamento de reveal existente segue intacto.
- `LandingSections.test.tsx` — reescrito para as seções e a copy do Trend Hunter.
- `LiquidGlassNavbar.test.tsx` — marca e links atualizados.
- `page.test.tsx` — composição.

Verificação final: `npm test` e `npm run lint`.

## Arquivos

Novos:

```
app/components/site-content.ts
app/components/GlassSurface.tsx
app/components/GlassSurface.test.tsx
app/components/hero-ripple.ts
app/components/hero-ripple.test.ts
app/components/HeroRippleCanvas.tsx
scripts/optimize-hero-images.mjs
public/fonts/inter-latin-wght-normal.woff2
public/hero-base.webp
public/hero-reveal.webp
```

Alterados:

```
app/globals.css                        tokens, tipografia, vidro, seções
app/layout.tsx                         metadata do Trend Hunter, preload da fonte
app/page.tsx                           composição
app/components/liquid-glass.ts         reescrita
app/components/liquid-glass.test.ts    reescrita
app/components/CircularRevealHero.tsx  painel de vidro, canvas, remoção do crosshair
app/components/CircularRevealHero.test.tsx
app/components/LandingSections.tsx     reescrita
app/components/LandingSections.test.tsx
app/components/LiquidGlassNavbar.tsx   marca, uso do GlassSurface
app/components/LiquidGlassNavbar.test.tsx
```

## Fora de escopo

- Seção de preço.
- Persistência de leads no Drizzle (o CTA é link externo).
- Remoção dos `.jpg` originais.
- Suporte a refração em Safari e Firefox além do fallback de blur.

## Riscos

| Risco | Mitigação |
| --- | --- |
| WebGL indisponível ou bloqueado | Camadas CSS atuais continuam como caminho de fallback completo. |
| Custo do filtro com aberração cromática | Restrito ao painel do hero; navbar e cards usam a cadeia simples. |
| Ondulação causar desconforto de movimento | Canvas não monta sob `prefers-reduced-motion`. |
| `feImage` com data URL varia entre engines | Já validado no navbar atual; a detecção por `CSS.supports` permanece. |
