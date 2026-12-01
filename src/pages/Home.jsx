import Blobs from "../components/Blobs";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import About from "../components/About";
import Works from "../components/Works";
import Contact from "../components/Contact";

export default function Home() {
  return (
    <div className="relative overflow-x-clip">
      <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden>
        <Blobs />
      </div>
      <Nav />
      <main id="main" className="relative flex flex-col gap-24 pb-24 md:gap-40">
        <Hero />
        <About />
        <Works />
        <Contact />
      </main>
    </div>
  );
}
