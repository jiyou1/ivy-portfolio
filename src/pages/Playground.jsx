import { useEffect } from "react";
import { Link } from "react-router-dom";
import PlaygroundGallery from "../components/PlaygroundGallery";
import { SHOW_PLAYGROUND_ON_HOME } from "../data/site";

export default function Playground() {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = "Playground · Ivy Jiyou Lee";
    window.scrollTo({ top: 0, behavior: "instant" });
    return () => { document.title = previousTitle; };
  }, []);

  return (
    <main className="playground-shell w-full pb-16 pt-8">
      <a href={SHOW_PLAYGROUND_ON_HOME ? "/#playground" : "/"} className="text-label text-grayt hover:text-ink">
        ← Back to portfolio
      </a>
      <div className="mt-10 mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="playground-title" className="text-page-title font-normal leading-tight">Playground</h1>
          <p className="mt-2 text-body text-ink/80">A collection of creative experiments, visual explorations, and ideas in motion.</p>
        </div>
        <Link to="/playground/lattelearn-focus" className="inline-flex min-h-11 items-center text-label font-semibold underline underline-offset-4">
          Try the LatteLearn focus screen ↗
        </Link>
      </div>
      <PlaygroundGallery labelledBy="playground-title" />
    </main>
  );
}
