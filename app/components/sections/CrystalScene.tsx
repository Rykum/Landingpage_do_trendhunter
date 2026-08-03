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
      mount.appendChild(renderer.domElement);

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
      camera.position.set(0, 0, 4.2);

      // Ambiente procedural: um degradê da paleta da marca vira o env map
      // que o vidro refrata. Sem isso, transmission não tem o que mostrar.
      const envCanvas = document.createElement("canvas");
      envCanvas.width = 64;
      envCanvas.height = 256;
      const ctx = envCanvas.getContext("2d");
      if (ctx) {
        const grad = ctx.createLinearGradient(0, 0, 0, 256);
        grad.addColorStop(0, "#ff2f9c");
        grad.addColorStop(0.35, "#8959ff");
        grad.addColorStop(0.7, "#4fc8ff");
        grad.addColorStop(1, "#050210");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 256);
      }
      const envTexture = new THREE.CanvasTexture(envCanvas);
      envTexture.mapping = THREE.EquirectangularReflectionMapping;
      envTexture.colorSpace = THREE.SRGBColorSpace;

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envRT = pmrem.fromEquirectangular(envTexture);
      scene.environment = envRT.texture;

      const geometry = new THREE.OctahedronGeometry(1.15, 0);
      geometry.scale(1, 1.55, 1);

      const material = new THREE.MeshPhysicalMaterial({
        transmission: 1,
        thickness: 1.6,
        roughness: 0.08,
        ior: 1.7,
        metalness: 0,
        // Dispersão cromática: a mesma ideia do filtro do GlassSurface.
        iridescence: 0.4,
        iridescenceIOR: 1.4,
        color: new THREE.Color("#c9b3ff"),
        attenuationColor: new THREE.Color("#8959ff"),
        attenuationDistance: 1.4,
        envMapIntensity: 1.4,
        transparent: true,
      });

      const crystal = new THREE.Mesh(geometry, material);
      scene.add(crystal);

      const key = new THREE.PointLight("#ff2f9c", 22, 12);
      key.position.set(-2.4, 2.2, 2.6);
      const rim = new THREE.PointLight("#4fc8ff", 14, 12);
      rim.position.set(2.6, -1.4, 1.8);
      scene.add(key, rim);

      const resize = () => {
        const { width, height } = mount.getBoundingClientRect();
        if (width < 2 || height < 2) return;
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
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
