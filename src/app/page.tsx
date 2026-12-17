import Navbar from "@/components/navigation/Navbar";
import Footer from "@/components/ui/Footer";
import Hero from "@/components/sections/Hero";
import PinnedStory from "@/components/sections/PinnedStory";
import Marquee from "@/components/sections/Marquee";
import HowItWorks from "@/components/sections/HowItWorks";
import FeaturedEvents from "@/components/sections/FeaturedEvents";
import ClosingCTA from "@/components/sections/ClosingCTA";
import SmoothScroll from "@/components/animations/SmoothScroll";

export const instant = false;

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Navbar />
      <main className="flex-1">
        <Hero />
        <PinnedStory />
        <Marquee />
        <HowItWorks />
        <FeaturedEvents />
        <ClosingCTA />
      </main>
      <Footer />
    </>
  );
}
