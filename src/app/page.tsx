import { About } from "@/components/about/About";
import { Contact } from "@/components/contact/Contact";
import { Hero } from "@/components/hero/Hero";
import { Manifesto } from "@/components/manifesto/Manifesto";
import { Process } from "@/components/process/Process";
import { Services } from "@/components/services/Services";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <main>
      <Hero />
      <Manifesto />
      <Work />
      <Services />
      <Process />
      <About />
      <Contact />
    </main>
  );
}
