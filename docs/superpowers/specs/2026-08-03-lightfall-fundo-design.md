# Lightfall como fundo abaixo da hero — Design

Data: 2026-08-03
Branch: `Pedro_Munhoz`
Base: commit `bd463ea`

## Objetivo

Integrar o `Lightfall` — shader de raios de luz do registro @react-bits, em
`ogl` — como camada de fundo da página **abaixo da hero**, entrando com uma
transição suave em fade e mantendo peso constante daí até o rodapé.

## Decisões do dono do projeto

1. **Fade só na borda da hero.** Os raios não existem sobre a hero, entram
   com uma única transição quando ela sai da viewport, e ficam com o mesmo
   peso em todas as seções seguintes. Não há variação por capítulo.
2. **Sem porta de largura ou de núcleos.** Roda em qualquer aparelho, exceto
   sob movimento reduzido. O custo em celular de entrada foi apresentado e
   aceito conscientemente; as mitigações da seção "Custo" existem para
   reduzi-lo sem alterar essa decisão.

## Arquivos

| Arquivo | O quê |
| --- | --- |
| `app/components/Lightfall.jsx` | do registro. Única edição: apagar o `import './Lightfall.css'` |
| `app/components/Lightfall.css` | **deletado** — vira uma regra no `@layer sections` |
| `app/components/Lightfall.d.ts` | novo, espelhando `OrbitImages.d.ts` |
| `app/components/sections/LightfallBackdrop.tsx` | novo — portas, import dinâmico, observador, fade |
| `app/components/sections/LightfallBackdrop.test.tsx` | novo |
| `app/styles/sections.css` | a regra da camada |
| `app/page.tsx` | monta a camada |

O CSS não fica em folha própria importada pelo componente: um `import` de
folha solta cai **fora** do `@layer sections` e portanto ganha de tudo que
está dentro dele. Foi a mesma correção aplicada ao `OrbitImages` no commit
`4827fe9` (ver o comentário em `sections.css`, seção "OrbitImages").

## Empilhamento

Em `app/page.tsx`, imediatamente depois do `<ChapterBackdrop />`:

```tsx
<ChapterBackdrop />
<LightfallBackdrop />
```

`.chapter-backdrop` é `fixed; z-index: 0`; `.section` e `.site-footer` são
`relative; z-index: 1`. A camada nova é `fixed; z-index: 0` também — vindo
depois no DOM, pinta **acima** do gradiente de capítulos e **abaixo** de todo
o conteúdo. Nenhum `z-index` existente muda.

`mix-blend-mode: screen` faz o preto do shader desaparecer: só a luz soma.
As cores de capítulo continuam mandando no fundo, e os raios são um
acréscimo, não uma cobertura.

## O fade

Um `IntersectionObserver` sobre `.reveal-hero`, `threshold: 0`. Enquanto a
hero interseccionar, `data-visible="false"`; quando ela sai inteira da
viewport, `"true"`. A hero não é tocada — o observador a lê de fora, como o
`ChapterBackdrop` já lê `[data-chapter]`.

```css
.lightfall-backdrop {
  position: fixed;
  inset: 0;
  z-index: 0;
  opacity: 0;
  mix-blend-mode: screen;
  transition: opacity var(--dur-chapter) ease;
  pointer-events: none;
}

.lightfall-backdrop[data-visible="true"] { opacity: 0.4; }
```

`--dur-chapter` são 1100ms: a entrada dos raios tem a mesma cadência das
transições de capítulo. A camada nasce em `opacity: 0` no HTML servido, então
não há lampejo sobre a hero antes da hidratação.

## Custo

- **Teto de DPR em 1.5**, o mesmo do cristal (`MAX_DPR` em `CrystalScene.tsx`).
  Num aparelho com DPR 3 isso corta o preenchimento pela metade, sem
  diferença visível num fundo a 40% de opacidade.
- **`paused` enquanto a hero está na tela** e enquanto a aba está em segundo
  plano (`visibilitychange`). A prop já existe no componente e pula só o
  `render`.
- **Sem WebGL → não monta.** Não é porta de preferência: é a única saída
  correta quando o contexto não existe.
- **`ogl` por import dinâmico**, como o `three` no `CrystalScene`: fora do
  bundle inicial, baixado depois do primeiro paint.
- **Movimento reduzido → `null`**, e o `ogl` nunca é baixado. Mesma garantia
  que a página já dá para o `gsap`.

## Props

```
colors={['#8959ff', '#ff2f9c', '#4fc8ff']}   os três tokens da marca
backgroundGlow={0}        o glow do shader lavaria as cores de capítulo sob `screen`
mouseInteraction={false}  a camada é pointer-events:none — o listener nunca dispararia
streakCount={3} speed={0.35} glow={0.9} opacity={1}
```

A opacidade final fica no CSS, no compositor, não no shader.

**Armadilha do componente do registro:** o array de dependências do
`useEffect` inclui `colors`. Um array literal inline recriaria o contexto
WebGL a cada render. As constantes ficam no escopo do módulo.

## Testes

1. Sob movimento reduzido não renderiza nada e não importa `ogl`.
2. Sem WebGL não renderiza.
3. Nasce com `data-visible="false"` — raios ausentes sobre a hero sem
   depender de JavaScript.
4. A hero saindo da viewport vira `data-visible="true"`.
5. A camada é `aria-hidden`.

## Verificação

`npm test && npm run lint && npm run build` verdes. Três pontos só se
decidem a olho, e vão para
`docs/superpowers/2026-08-03-verificacao-visual-pendente.md`:

- se `0.4` é o peso certo;
- se o `screen` não estoura o rosa do capítulo `cta`;
- se o scroll aguenta em celular de entrada.
