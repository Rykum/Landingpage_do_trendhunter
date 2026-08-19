import CircularRevealHero from "./components/CircularRevealHero";
import LandingSections from "./components/LandingSections";
import LiquidGlassNavbar from "./components/LiquidGlassNavbar";
import AcidSquaresBackdrop from "./components/sections/AcidSquaresBackdrop";
import ChapterBackdrop from "./components/sections/ChapterBackdrop";
import LightfallBackdrop from "./components/sections/LightfallBackdrop";
import PlasmaBackdrop from "./components/sections/PlasmaBackdrop";

export default function Page() {
  return (
    <main className="landing-page">
      <ChapterBackdrop />
      {/* Depois do backdrop de propósito: empatam em z-index 0 e a ordem do
          documento é o que põe os raios acima do gradiente de capítulos. */}
      <LightfallBackdrop />
      {/* Depois dos raios pela mesma razão, e porque a regra que apaga o
          lightfall quando o plasma acende é um seletor irmão: ela depende
          desta ordem. */}
      <PlasmaBackdrop />
      {/* Última camada da pilha de fundo, e a que vale no encerramento: por
          vir depois, ela pinta por cima do plasma enquanto os dois cruzam. */}
      <AcidSquaresBackdrop />
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
  );
}
