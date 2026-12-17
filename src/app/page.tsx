import Navigation from "@/components/layout/Navigation";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Philosophy from "@/components/sections/Philosophy";
import Capabilities from "@/components/sections/Capabilities";
import Projects from "@/components/sections/Projects";
import Experience from "@/components/sections/Experience";
import Toolkit from "@/components/sections/Toolkit";
import Approach from "@/components/sections/Approach";
import SignatureIntro from "@/components/animations/SignatureIntro";
import { getPortfolioState } from "@/lib/portfolio-actions";

export const dynamic = "force-dynamic";

export default async function Page() {
  const state = await getPortfolioState();

  return (
    <>
      <SignatureIntro />
      <Navigation />
      <main>
        <Hero state={state} />
        <Philosophy
          headlineLines={state.aboutHeadlineLines}
          lead={state.aboutLead}
          body={state.aboutBody}
        />
        <Capabilities />
        <Projects projects={state.projects} />
        <Experience experience={state.experience} />
        <Toolkit skills={state.skills} />
        <Approach />
      </main>
      <Footer />
    </>
  );
}
