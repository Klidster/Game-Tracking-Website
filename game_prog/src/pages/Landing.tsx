import Navbar from "../components/common/Navbar";
import Footer from "../components/common/Footer";

import Hero from "../components/landing/Hero";
import GamePreview from "../components/landing/GamePreview";
import Features from "../components/landing/Features";
import HowItWorks from "../components/landing/HowItWorks";
import CallToAction from "../components/landing/CallToAction";

export default function Landing() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <GamePreview />
        <Features />
        <HowItWorks />
        <CallToAction />
      </main>

      <Footer />
    </>
  );
}