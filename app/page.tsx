import CircularRevealHero from "./components/CircularRevealHero";
import LandingSections from "./components/LandingSections";
import LiquidGlassNavbar from "./components/LiquidGlassNavbar";
import ChapterBackdrop from "./components/sections/ChapterBackdrop";
import LightfallBackdrop from "./components/sections/LightfallBackdrop";

export default function Page() {
  return (
    <main className="landing-page">
      <ChapterBackdrop />
      {/* Depois do backdrop de propósito: empatam em z-index 0 e a ordem do
          documento é o que põe os raios acima do gradiente de capítulos. */}
      <LightfallBackdrop />
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
  );
}
