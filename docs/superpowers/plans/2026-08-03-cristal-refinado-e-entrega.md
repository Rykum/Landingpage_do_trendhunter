# Cristal refinado e seção da entrega — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:subagent-driven-development.

**Goal:** Corrigir o enquadramento e a qualidade do cristal, e refazer a seção "A entrega" trocando o scroll pinado por uma coreografia de entrada, com as fontes monitoradas em chips de vidro.

**Base:** commit `db5839d`, branch `Pedro_Munhoz`.

## Global Constraints

- **A hero não é tocada:** `CircularRevealHero.tsx`, `HeroRippleCanvas.tsx`, `hero-ripple.ts`, `hero-motion.ts`, `GlassSurface.tsx`, `liquid-glass.ts`, `LiquidGlassNavbar.tsx`, e as regras de hero/navbar/vidro/botão do `globals.css`.
- CSS novo dentro do único `@layer sections { }` de `app/styles/sections.css`.
- Elementos decorativos: `aria-hidden`, nunca portadores de informação.
- `prefers-reduced-motion: reduce` entrega a página parada e completa.
- Não perturbar, no `CrystalScene`: o descarte de recursos, a guarda da corrida de unmount, as portas de capacidade, e o isolamento do chunk dinâmico. Os quatro foram verificados corretos com reprodução independente.
- **Marcas de terceiros:** apenas as versões monocromáticas oficiais, sem alteração de forma, sem efeito 3D aplicado ao próprio glifo. O tratamento tridimensional fica no chip que as sustenta.
- `npm test`, `npm run lint` e `npm run build` verdes antes de cada commit.

---

### Task 17: Cristal — enquadramento e material

**Files:** modify `app/components/sections/CrystalScene.tsx`, `app/styles/sections.css`

- [ ] **Step 1: Corrigir o enquadramento**

O objeto não cabe no tronco de visão. Com `fov: 38` e `camera.position.z = 4.2`, a meia-altura visível no plano do objeto é `tan(38°/2) × 4.2 ≈ 1.446`. A geometria atual tem raio `1.15` escalado por `1.55` em Y, meia-altura `1.78`. Ele é cortado sempre.

Trocar por um enquadramento com folga: raio `1.0`, escala Y `1.35` (meia-altura `1.35`), câmera em `z = 5.6` — meia-altura visível `1.93`, folga de ~43%. Isso também evita corte quando a caixa fica mais larga que alta.

Acrescentar, logo após criar a câmera:

```tsx
      // Enquadramento com folga: o objeto tem meia-altura 1.35 e o tronco
      // de visão, 1.93 neste z. Sem essa margem ele é cortado quando a
      // caixa muda de proporção.
      camera.position.set(0, 0, 5.6);
```

E em `resize()`, garantir que a câmera recue quando a caixa for mais estreita que alta, para o objeto nunca encostar nas laterais:

```tsx
      const aspect = width / height;
      camera.aspect = aspect;
      camera.position.z = aspect < 1 ? 5.6 / aspect : 5.6;
      camera.updateProjectionMatrix();
```

- [ ] **Step 2: Trocar a geometria**

`OctahedronGeometry(1.15, 0)` são oito triângulos planos — é a causa direta da aparência de baixo polígono. O material de vidro precisa de normais suaves para a refração variar continuamente.

```tsx
      // Detalhe 4 projeta os vértices na esfera: forma líquida, normais
      // contínuas. O alongamento em Y devolve a silhueta de cristal.
      const geometry = new THREE.IcosahedronGeometry(1.0, 4);
      geometry.scale(0.82, 1.35, 0.82);
      geometry.computeVertexNormals();
```

- [ ] **Step 3: Refazer o material**

Substituir o `MeshPhysicalMaterial` inteiro. Trocar `iridescence` (película fina, efeito de bolha de sabão) por `dispersion`, que existe em three 0.185.1 e é refração cromática de verdade:

```tsx
      const material = new THREE.MeshPhysicalMaterial({
        transmission: 1,
        // Espessura alta faz a luz percorrer mais vidro antes de sair.
        thickness: 2.4,
        // Quase liso: vidro polido, não fosco.
        roughness: 0.04,
        ior: 1.52,
        metalness: 0,
        // Refração cromática real. É o que o filtro do GlassSurface faz em
        // 2D, aqui resolvido pelo próprio material.
        dispersion: 3.2,
        clearcoat: 1,
        clearcoatRoughness: 0.05,
        color: new THREE.Color("#ffffff"),
        // A cor entra pela atenuação, não pelo difuso: é assim que vidro
        // colorido se comporta — quanto mais espesso, mais saturado.
        attenuationColor: new THREE.Color("#8959ff"),
        attenuationDistance: 2.2,
        envMapIntensity: 2.4,
        transparent: true,
      });
```

- [ ] **Step 4: Corrigir o pipeline de cor do renderer**

Sem mapeamento de tom, os valores altos da transmissão são cortados duro e o objeto fica plástico. Acrescentar logo após criar o renderer:

```tsx
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
```

Verificar os três nomes contra `node_modules/three` antes de usar.

- [ ] **Step 5: Dar ao vidro algo digno de refratar**

O ambiente atual é um degradê de 64×256 — não tem estrutura, então a refração não mostra nada. Substituir por um ambiente com bandas e focos de luz definidos, que é o que produz os brilhos internos do vidro:

```tsx
      const envCanvas = document.createElement("canvas");
      envCanvas.width = 512;
      envCanvas.height = 256;
      const ctx = envCanvas.getContext("2d");
      if (ctx) {
        // Fundo: o gradiente vertical da marca.
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#1a0b3d");
        grad.addColorStop(0.45, "#8959ff");
        grad.addColorStop(0.72, "#ff2f9c");
        grad.addColorStop(1, "#050210");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 512, 256);

        // Focos de luz: são eles que viram os brilhos dentro do vidro.
        // Sem alguma estrutura clara, a refração não tem o que mostrar.
        const spots: Array<[number, number, number, string]> = [
          [110, 70, 58, "#ffffff"],
          [330, 48, 40, "#dff3ff"],
          [430, 150, 52, "#4fc8ff"],
          [210, 190, 46, "#ff2f9c"],
        ];
        for (const [x, y, r, color] of spots) {
          const glow = ctx.createRadialGradient(x, y, 0, x, y, r);
          glow.addColorStop(0, color);
          glow.addColorStop(1, "transparent");
          ctx.fillStyle = glow;
          ctx.fillRect(x - r, y - r, r * 2, r * 2);
        }
      }
```

O resto do bloco de ambiente (CanvasTexture, mapping, PMREM) permanece como está, inclusive o descarte.

- [ ] **Step 6: Ajustar as luzes**

Com transmissão e ambiente fortes, as duas point lights atuais estouram. Reduzir e reposicionar:

```tsx
      const key = new THREE.PointLight("#ffffff", 9, 18);
      key.position.set(-3.2, 3.0, 3.4);
      const rim = new THREE.PointLight("#4fc8ff", 6, 18);
      rim.position.set(3.0, -1.8, 2.2);
      scene.add(key, rim);
```

- [ ] **Step 7: Dar mais espaço à cena no CSS**

Em `.crystal-scene`, trocar `width: min(30vw, 22rem)` por `width: min(34vw, 26rem)` e `max-height: 68%` por `max-height: 78%`. Com o enquadramento corrigido o objeto já não encosta nas bordas, então a caixa maior mostra mais do halo em vez de mais corte.

- [ ] **Step 8: Verificar**

`npm test && npm run lint && npm run build`. Registrar no relatório os três nomes de API verificados no Step 4 e confirmar que `dispersion` existe no `MeshPhysicalMaterial` de 0.185.1.

- [ ] **Step 9: Commit**

```bash
git commit -m "fix: enquadramento e material do cristal com dispersão real"
```

---

### Task 18: A entrega — coreografia de entrada no lugar do scroll pinado

**Files:** modify `app/components/sections/AlertShowcase.tsx`, `app/components/sections/AlertShowcase.test.tsx`, `app/styles/sections.css`

- [ ] **Step 1: Remover o pin**

Em `AlertShowcase.tsx`, apagar todo o ramo `media.add(PIN_BREAKPOINT, ...)` — a timeline com `pin: true`, `scrub`, `end: "+=200%"` e `anticipatePin`. Remover a constante `PIN_BREAKPOINT`. Remover também o ramo `media.add("(max-width: 1023px)", ...)`, já que a coreografia nova passa a valer em todas as larguras.

Com isso a página deixa de ter qualquer pin. Atualizar o comentário do componente, que hoje diz que este é o único pin da página.

Em `sections.css`, remover de `.alert-showcase` o `min-height: 100svh` (existia só para o pin ter o que segurar) e o `@media (max-width: 1023px)` que o zerava. Manter `display: grid` e `align-content: center`.

- [ ] **Step 2: Escrever a coreografia**

Uma timeline única, disparada uma vez quando a seção entra, sem scrub. O conteúdo já está no DOM: a animação parte de `opacity`/`transform` e chega ao estado assentado.

```tsx
    const context = gsap.context(() => {
      const timeline = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: { trigger: root, start: "top 68%", once: true },
      });

      timeline
        // 1. O cabeçalho entra por máscara, de baixo para cima.
        .from(".alert-showcase__narrative .section__eyebrow", {
          yPercent: 120,
          opacity: 0,
          duration: 0.5,
        })
        .from(
          ".alert-showcase__narrative .section__title",
          { yPercent: 60, opacity: 0, duration: 0.7 },
          "-=0.32",
        )
        // 2. Os três estágios sobem escalonados, cada um puxando o seguinte.
        .from(
          ".alert-showcase__stage",
          { y: 34, opacity: 0, duration: 0.6, stagger: 0.13 },
          "-=0.35",
        )
        // 3. As fontes brotam com um leve overshoot — é o momento em que
        //    a varredura "liga".
        .from(
          ".alert-showcase__source",
          {
            scale: 0.6,
            opacity: 0,
            duration: 0.5,
            stagger: 0.07,
            ease: "back.out(2.2)",
          },
          "-=0.3",
        )
        // 4. O cartão chega inteiro, em perspectiva, e assenta.
        .from(
          ".alert-card",
          {
            opacity: 0,
            y: 48,
            rotateX: -14,
            transformPerspective: 900,
            duration: 0.8,
          },
          "-=0.45",
        )
        // 5. E só então as linhas dele se escrevem, uma a uma.
        .from(
          ".alert-card__row",
          { opacity: 0, y: 16, duration: 0.45, stagger: 0.11 },
          "-=0.4",
        );
    }, root);
```

Manter o `root.dataset.motion = "animated"` **antes** de `gsap.context`, e a limpeza com `context.revert()`, `ScrollTrigger.refresh()` e `root.dataset.motion = "static"`.

Remover do CSS a regra que recuava os estágios 2 e 3 (`.alert-showcase[data-motion="animated"] .alert-showcase__stage:not([data-index="0"]) { opacity: 0.3 }`) e as regras de movimento reduzido associadas — com `gsap.from` o estado inicial vem da própria timeline, e um estado inicial no CSS faria a animação partir do lugar errado.

- [ ] **Step 3: Fontes como chips**

Trocar o `<li>` simples das fontes por um chip com marca. Em `AlertShowcase.tsx`, a lista de fontes passa a renderizar um ícone mais o nome:

```tsx
          <ul className="alert-showcase__sources">
            {ALERT.sources.map((source) => (
              <li key={source} className="alert-showcase__source">
                <span className="alert-showcase__source-mark" aria-hidden="true">
                  <SourceMark name={source} />
                </span>
                {source}
              </li>
            ))}
          </ul>
```

Criar `app/components/sections/SourceMark.tsx` como componente de servidor: recebe `name` e devolve o glifo monocromático correspondente em SVG inline, com `fill="currentColor"`. Os cinco nomes vêm de `ALERT.sources`: `TikTok`, `Instagram`, `YouTube`, `Catálogos e lojas`, `Sites e canais`.

**Restrição de marca, obrigatória:** usar apenas as formas monocromáticas oficiais, sem alterar proporção ou geometria, sem gradiente, sem efeito 3D sobre o glifo. Para "Catálogos e lojas" e "Sites e canais", que não são marcas, desenhar glifos próprios (uma etiqueta de preço e uma antena/onda). Um nome desconhecido devolve `null` — nunca um glifo errado.

- [ ] **Step 4: CSS dos chips**

```css
  .alert-showcase__source {
    display: inline-flex;
    gap: 0.5rem;
    align-items: center;
    padding: 0.45rem 0.85rem;
    border: 1px solid var(--hairline);
    border-radius: 999px;
    background: rgb(255 255 255 / 4%);
    color: var(--ink-dim);
    font-size: 0.85rem;
    /* O tratamento tridimensional vive no chip, nunca no glifo. */
    box-shadow:
      inset 0 1px 0 rgb(255 255 255 / 14%),
      0 0.5rem 1.25rem rgb(3 0 16 / 40%);
  }

  .alert-showcase__source-mark {
    display: grid;
    place-items: center;
    width: 1rem;
    height: 1rem;
    color: var(--ink);
  }

  .alert-showcase__source-mark svg {
    width: 100%;
    height: 100%;
    display: block;
  }
```

Remover a regra antiga de `.alert-showcase__sources li`, que já não se aplica.

- [ ] **Step 5: Atualizar os testes**

Em `AlertShowcase.test.tsx`, trocar o teste que afirma "não pina nada quando não há animação disponível" por um que afirme que a seção **nunca** pina — verificar que o componente não contém a string `pin` nas opções, ou simplesmente remover esse teste e acrescentar um que garanta que as cinco fontes continuam visíveis com seus nomes. Manter os testes de conteúdo existentes. Acrescentar teste para `SourceMark`: nome conhecido devolve um `<svg>`, nome desconhecido devolve `null`.

- [ ] **Step 6: Verificar e commitar**

`npm test && npm run lint && npm run build`, depois:

```bash
git commit -m "feat: coreografia de entrada na seção da entrega, sem pin"
```

---

## Self-review

**Cobertura:** enquadramento e material do cristal (Task 17); remoção do pin, coreografia e chips de fontes (Task 18).

**Números verificados:** `tan(19°) × 4.2 = 1.446` contra meia-altura `1.78` — o corte atual. Depois: `tan(19°) × 5.6 = 1.928` contra `1.35` — folga de 43%.

**Risco:** `dispersion` só tem efeito com `transmission > 0` e custa uma passada extra de renderização. Se o scroll engasgar, é o primeiro número a baixar.
