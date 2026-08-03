"use client";

import { useEffect, useRef } from "react";
import { canRenderCrystal } from "../motion/webgl-support";

/** Retina só queima preenchimento num objeto que a refração já borra. */
const MAX_DPR = 1.5;

/**
 * Cristal de vidro roxo. Three.js entra por import dinâmico e só depois
 * das portas de capacidade — em qualquer recusa a seção segue sem o objeto,
 * que é decoração e nunca carrega informação.
 */
export default function CrystalScene(): React.JSX.Element {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || !canRenderCrystal()) return;

    let disposed = false;
    let cleanup: (() => void) | null = null;

    void import("three").then((THREE) => {
      if (disposed || !mount) return;

      const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR));
      renderer.setClearAlpha(0);
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      // Enquadramento com folga: o objeto tem meia-altura 1.35 e o tronco
      // de visão, 1.93 neste z. Sem essa margem ele é cortado quando a
      // caixa muda de proporção.
      camera.position.set(0, 0, 5.6);

      // Ambiente procedural: um degradê da paleta da marca vira o env map
      // que o vidro refrata. Sem isso, transmission não tem o que mostrar.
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
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromEquirectangular(envTexture);
      scene.environment = envRT.texture;

      // Detalhe 4 projeta os vértices na esfera: forma líquida, normais
      // contínuas. O alongamento em Y devolve a silhueta de cristal.
      //
      // Nada de computeVertexNormals aqui. A geometria é não-indexada, e
      // nesse caso o método atribui a normal da face a cada vértice —
      // sombreamento plano, exatamente o que queremos evitar. O construtor
      // já entrega as normais suaves corretas, e scale() as transforma pela
      // inversa transposta, então elas sobrevivem ao alongamento em Y.
      const geometry = new THREE.IcosahedronGeometry(1.0, 4);
      geometry.scale(0.82, 1.35, 0.82);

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
        // Acima do 1.4 original, mas sem fixar o especular do clearcoat nos
        // focos quase brancos do ambiente — clearcoat e transmissão leem
        // este mesmo uniforme.
        envMapIntensity: 1.8,
        transparent: true,
      });

      const crystal = new THREE.Mesh(geometry, material);
      scene.add(crystal);

      const key = new THREE.PointLight("#ffffff", 9, 18);
      key.position.set(-3.2, 3.0, 3.4);
      const rim = new THREE.PointLight("#4fc8ff", 6, 18);
      rim.position.set(3.0, -1.8, 2.2);
      scene.add(key, rim);

      const resize = () => {
        const { width, height } = mount.getBoundingClientRect();
        if (width < 2 || height < 2) return;
        renderer.setSize(width, height, false);
        const aspect = width / height;
        camera.aspect = aspect;
        // Recuar em caixa retrato mantém a meia-largura visível constante:
        // o 1/aspect da distância cancela o aspect da própria fórmula. O
        // teto evita ultrapassar camera.far (100) e sumir com o objeto.
        camera.position.z = aspect < 1 ? Math.min(5.6 / aspect, 40) : 5.6;
        camera.updateProjectionMatrix();
      };

      let visible = false;
      let queued = false;

      const render = () => {
        queued = false;
        if (!visible) return;
        const rect = mount.getBoundingClientRect();
        const progress =
          1 - rect.top / Math.max(1, window.innerHeight + rect.height);

        crystal.rotation.y = progress * Math.PI * 2.4;
        crystal.rotation.x = 0.32 + progress * Math.PI * 0.7;

        renderer.render(scene, camera);
      };

      // O loop dorme como o da hero: só acorda em scroll, resize ou
      // quando a seção volta à viewport.
      const schedule = () => {
        if (queued || disposed || !visible) return;
        queued = true;
        requestAnimationFrame(render);
      };

      const observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? false;
          if (visible) schedule();
        },
        { rootMargin: "120px" },
      );
      observer.observe(mount);

      const onResize = () => {
        resize();
        schedule();
      };

      const onContextLost = (event: Event) => {
        event.preventDefault();
        mount.dataset.active = "false";
      };

      resize();
      mount.dataset.active = "true";

      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", onResize);
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);

      cleanup = () => {
        observer.disconnect();
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", onResize);
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);

        geometry.dispose();
        material.dispose();
        envTexture.dispose();
        envRT.dispose();
        pmrem.dispose();
        renderer.dispose();
        renderer.domElement.remove();
        mount.dataset.active = "false";
      };
    });

    return () => {
      disposed = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={mountRef}
      className="crystal-scene"
      data-active="false"
      aria-hidden="true"
    />
  );
}
