import AlertShowcase from "./sections/AlertShowcase";
import Dossier from "./sections/Dossier";
import FinalCall from "./sections/FinalCall";
import NoiseField from "./sections/NoiseField";
import Objections from "./sections/Objections";
import PillarOrbit from "./sections/PillarOrbit";
import SignalRoute from "./sections/SignalRoute";
import SignalWatch from "./sections/SignalWatch";
import SiteFooter from "./sections/SiteFooter";

export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <SignalWatch />

      <NoiseField />

      <AlertShowcase />

      <PillarOrbit />

      <SignalRoute />

      <Dossier />

      <Objections />

      <FinalCall />

      <SiteFooter />
    </>
  );
}
