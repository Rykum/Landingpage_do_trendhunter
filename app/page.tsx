import CircularRevealHero from "./components/CircularRevealHero";
import LandingSections from "./components/LandingSections";
import LiquidGlassNavbar from "./components/LiquidGlassNavbar";
import ChapterBackdrop from "./components/sections/ChapterBackdrop";

export default function Page() {
  return (
    <main className="landing-page">
      <ChapterBackdrop />
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
  );
}
