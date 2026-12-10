import { Hero } from "@/components/hero/Hero";
import { Manifesto } from "@/components/manifesto/Manifesto";
import { Services } from "@/components/services/Services";
import { Work } from "@/components/work/Work";

export default function Home() {
  return (
    <main>
      <Hero />
      <Manifesto />
      <Work />
      <Services />
    </main>
  );
}
