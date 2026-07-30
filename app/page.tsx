import CircularRevealHero from "./components/CircularRevealHero";
import LandingSections from "./components/LandingSections";
import LiquidGlassNavbar from "./components/LiquidGlassNavbar";

export default function Page() {
  return (
    <main className="landing-page">
      <LiquidGlassNavbar />
      <CircularRevealHero />
      <LandingSections />
    </main>
  );
}
