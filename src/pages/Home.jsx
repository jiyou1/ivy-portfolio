import { Link } from "react-router-dom";
import Blobs from "../components/Blobs";
import Nav from "../components/Nav";
import Hero from "../components/Hero";
import About from "../components/About";
import Works from "../components/Works";
import Contact from "../components/Contact";
import PlaygroundGallery from "../components/PlaygroundGallery";
import { SHOW_PLAYGROUND_ON_HOME } from "../data/site";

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
        {SHOW_PLAYGROUND_ON_HOME && (
          <section id="playground" className="playground-shell w-full">
            <div className="mb-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <div>
                <h2 id="home-playground-title" className="text-section-title font-normal leading-tight">Playground</h2>
                <p className="mt-2 text-body text-ink/80">A collection of creative experiments, visual explorations, and ideas in motion.</p>
              </div>
              <Link to="/playground" className="inline-flex min-h-11 items-center text-label font-semibold underline underline-offset-4">
                Open Playground ↗
              </Link>
            </div>
            <PlaygroundGallery labelledBy="home-playground-title" />
          </section>
        )}
        <Contact />
      </main>
    </div>
  );
}
