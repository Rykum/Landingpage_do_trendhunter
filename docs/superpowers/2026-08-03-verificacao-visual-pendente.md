# Verificação visual pendente — narrativa abaixo da hero

Data: 2026-08-03
Branch: `Pedro_Munhoz`

As oito seções abaixo da hero foram implementadas, revisadas e testadas
(140 testes, lint e build verdes). O que segue é o que **nenhuma ferramenta
automática consegue resolver** — depende de olhos humanos em um navegador
real. Em ordem de prioridade.

## 0.0. Vidro trocado pelo do registro — a mudança mais arriscada da lista

O `GlassSurface` feito à mão foi **substituído** pelo
`@react-bits/GlassSurface-JS-CSS`, e com ele saíram `liquid-glass.ts` e seus
testes. Isso muda a aparência do **navbar** e do **painel da hero** — as duas
peças mais visíveis da página, e as únicas que os planos anteriores marcavam
como intocáveis. Conferir, em ordem:

- **O painel da hero não pode ter encolhido nem estourado.** A largura saiu
  do CSS e virou a prop `width="min(90vw, 44rem)"`, porque o componente do
  registro escreve `width`/`height` inline e anularia qualquer regra de CSS
  naquela caixa. Mesmo caso no navbar, com `min(92vw, 72rem)`.
- **O layout interno desceu um nível.** O conteúdo agora vive em
  `.glass-surface__content`; `.hero-panel` e `.liquid-glass-navbar__capsule`
  ficaram só com a caixa externa. Conferir o `space-between` do navbar (marca
  à esquerda, CTA à direita) e a centralização do painel da hero.
- **O visual do vidro mudou de receita.** O filtro do registro usa gradiente
  vermelho/azul em `difference` com deslocamento por canal, não o mapa que o
  `liquid-glass.ts` gerava. É outra refração, de propósito. Decidir a olho se
  a aberração cromática do painel da hero (`greenOffset` 12, `blueOffset` 24)
  está no ponto ou exagerada.
- **Safari e Firefox caem no fallback.** O componente do registro os recusa
  por `navigator.userAgent`, não por detecção de recurso — o componente
  anterior usava `CSS.supports` e era melhor nisso. **Abrir a página nos dois
  e confirmar que o desfoque simples do `.glass-surface--fallback` é
  aceitável**, porque é o que a maioria dos usuários de Mac e iPhone vai ver.
- **O contraste do texto sobre o vidro novo.** O `box-shadow` e o
  `background` mudaram; o texto branco do navbar e do painel precisa continuar
  legível sobre a hero clara.

## 0. Fundo de raios, capítulos e cristal — os três mais novos

Estas features entraram depois desta lista e **ninguém nunca as viu rodando**.

**Fundo de raios (`LightfallBackdrop`).** Camada de shader acima do gradiente
de capítulos e abaixo de todo o conteúdo. Ausente sobre a hero; entra com um
fade de 1,1s quando a hero sai por completo da viewport e mantém o mesmo peso
até o rodapé. Três decisões que só se resolvem olhando:

- **O peso.** `opacity: 0.4` em `.lightfall-backdrop[data-visible="true"]`.
  É o único número a mexer se os raios competirem com o texto.
- **A emenda com o capítulo `cta`.** A camada usa `mix-blend-mode: screen`,
  que soma luz. O `cta` é o capítulo mais claro e mais rosa da página
  (`--chap-b: #0d0630`, glow em `rgb(255 47 156 / 16%)`) — é ali, e só ali,
  que o `screen` pode estourar. Se estourar, a saída é uma regra que baixe a
  opacidade sob `[data-chapter="cta"]`, não mexer no blend.
- **O scroll em celular de entrada.** Foi decisão registrada do dono do
  projeto rodar o shader em toda largura e toda máquina, sem porta de
  núcleos — ver `docs/superpowers/specs/2026-08-03-lightfall-fundo-design.md`.
  As mitigações já aplicadas são o teto de DPR em 1.5, o `paused` sobre a
  hero e o `paused` com a aba em segundo plano. **Se engasgar, é aqui que a
  decisão precisa ser revista, e a porta a acrescentar é a de núcleos.**
  Também conferir na aba de rede que o chunk `Lightfall-*.js` (52kB) só baixa
  **depois** do primeiro paint, e **nunca** sob movimento reduzido.

**Transições de capítulo.** Role devagar do topo ao rodapé. A cor do fundo
deve *caminhar* entre as seções ao longo de ~1,1s, nunca saltar. Confira
especificamente:

- o dossiê chega sem brilho nenhum e volta a ter na seção seguinte;
- nenhuma seção fica presa na cor da anterior — se ficar, é a geometria do
  observador e o número a mexer é o `rootMargin` em `ChapterBackdrop.tsx`;
- a emenda entre o CTA final (`#0d0630`) e o rodapé (`#050210`) é o maior
  salto de cor da página e o único ponto que **não** interpola. Decida
  olhando se incomoda.

**Cristal.** Só existe em ≥1024px, com 4+ núcleos e sem movimento reduzido.
Confira que ele gira com o scroll, que o texto da seção continua legível ao
lado dele, e que ele não encosta na borda inferior da hero em janela baixa
(1024×640, por exemplo). Na aba de rede, o chunk de 524kb do Three.js só
pode baixar **depois** do primeiro paint — e nunca em mobile ou com
movimento reduzido.

**O ponto a medir se o scroll engasgar:** o material do cristal usa
`transmission: 1`, que renderiza a cena duas vezes por frame. Isso coincide
com a transição de capítulo `vigilia → ruido`, que repinta a viewport
inteira. É o único lugar da página onde dois trabalhos caros se sobrepõem.

## 1. Entrada e saída do pin — `AlertShowcase` (`#alerta`)

É o único pin da página (`start: "top top"`, `end: "+=200%"`, `pin: true`,
`anticipatePin: 1`), ativo apenas em ≥1024px. Conferir:

- nenhum salto de layout ao prender e ao soltar;
- os três estágios trocam de opacidade (0.3 → 1) de forma legível conforme o
  scroll avança;
- o cartão de alerta se monta linha por linha só no último estágio;
- rolar de volta para cima desfaz a sequência limpa.

Um `x` morto foi removido do tween — os estágios acendem, mas não se
deslocam. Se a transição ficar monótona, é uma decisão de motion design
pendente, não um defeito.

## 2. Convergência do ruído — `NoiseField` (`#problema`)

Os quatro estilhaços partem dispersos, com rotação leve e opacidade 0.28, e
convergem para uma coluna alinhada conforme o scroll. Conferir que a
convergência é suave, termina exatamente alinhada e não passa do ponto.
Em ≤859px a dispersão lateral é neutralizada de propósito — lá só deve haver
revelação escalonada por opacidade.

## 3. Numerais de fundo em 390px — `SignalRoute` (`#como`)

`.signal-route__numeral` fica a 7% de opacidade, atrás do título do passo,
e cresce com `18vw` em telas estreitas. Está estruturalmente atrás e não
intercepta cliques. Falta decidir a olho se lê como "número fantasma atrás
do título" (pretendido) ou "número emendado no texto" (defeito visual).

## 4. Botão primário sobre a íris que respira — `FinalCall` (`#contato`)

A íris pulsa 8s em loop (opacidade 0.7↔1, escala 0.94↔1.04) atrás do
conteúdo. Conferir que o botão do WhatsApp mantém contraste suficiente
**durante todo o ciclo**, não apenas no instante estático.

## 5. As três larguras completas

1440px, 768px e 390px, do topo ao rodapé:

- nenhuma barra de rolagem horizontal em ponto algum;
- ritmo alternando respiro e impacto, sem duas seções seguidas com a mesma
  densidade;
- âncoras do navbar (`#problema`, `#recursos`, `#como`) pousando com o
  título abaixo da barra fixa;
- fundo escurecendo progressivamente da hero ao rodapé, sem emenda visível.

## 6. Movimento reduzido

Ativar "reduzir movimento" no sistema e recarregar: toda seção mostra o
estado final, nada invisível ou deslocado, e a aba de rede **não** baixa o
`gsap`. O gate tem teste unitário reforçado (provado falhando com o guard
removido), mas o comportamento real de rede só o navegador mostra.

## 7. Navegação só por teclado

Tab do topo ao rodapé: anel de foco visível em todo elemento interativo,
ordem de foco seguindo a ordem visual, nada alcançável fora da viewport.

## 8. Peso da carga inicial

Aba de rede sem cache: `gsap` só aparece depois do primeiro paint e nunca
sob movimento reduzido; `trendhunter.jpeg` só baixa ao clicar no link do
print, no dossiê — nunca na carga inicial.

---

## Já resolvido, não precisa conferir

A medição de contraste que estava nesta lista foi feita por cálculo e
corrigida:

| Item | Antes | Depois |
| --- | --- | --- |
| Pilares inativos sob movimento reduzido | 3.79:1 | 8.69:1 |
| `--ink-faint` sobre `--night` | 3.77:1 (42%) | 5.88:1 (55%) |
| `--ink-faint` sobre `--surface-2` | 3.82:1 | 5.82:1 |
| Corpo de texto em `.noise-field__pain` e `.signal-watch__support` | `--ink-faint` | `--ink-dim` |

## Pendências de conteúdo

Campos `null` com `TODO` em `site-content.ts`, que hoje não renderizam
marcação nenhuma:

- `PROOF.clientCount` — número auditável de clientes ativos;
- `PROOF.testimonial` — depoimento com autorização;
- `OBJECTIONS.pricing` — objeção de preço, sem preço definido;
- `CONTACT.telegram` — link público do canal.

`ALERT.sample` não tem horário: no print, o `13:04` pertence à mensagem
acima, e o horário da própria mensagem do alerta está cortado fora do
quadro. Nada que não seja verificável entra na página.
