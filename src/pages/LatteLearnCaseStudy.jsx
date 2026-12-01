import { useEffect, useRef } from "react";
import ProjectTags from "../components/case/ProjectTags";
import { Link } from "react-router-dom";
import CafeMesh from "../components/lattelearn/CafeMesh";
import Toc from "../components/icoi/Toc";
import Slot from "../components/icoi/Slot";
import CompetitorMatrix from "../components/lattelearn/CompetitorMatrix";
import ZoomFigure from "../components/icoi/ZoomFigure";
import { FocusEmbed } from "../components/lattelearn/FocusScreen";
import SessionDemo from "../components/lattelearn/SessionDemo";
import SeeNext from "../components/SeeNext";
import {
  Community,
  Table2Columns,
  GitFork,
  CoffeeCup,
  Rocket,
  StatsReport,
  LightBulb,
  GithubCircle,
} from "iconoir-react";

/* LatteLearn case study, a sibling of the ICOI page: same architecture (TOC
   scrollspy rail, skip button, Slot placeholders, section scaffolding, the
   excerpt+means trace), different skin. The café palette is applied by
   OVERRIDING the shared CSS tokens on this page's root (CAFE_TOKENS below), so
   the reused ICOI components (Toc, Slot, BylawTrace, CaseBlobs) render warm
   without any per-page forks. Accent has two stops: --color-blue is the true
   accent (#8C6D46) for large glyphs / fills; --color-blue-text is a deeper
   accent-ink (#6E5436) for small text, which keeps contrast >= 4.5:1 on the bg. */

const ASSETS = "/case/lattelearn/";

/* café tokens layered over the site's shared token names */
const CAFE_TOKENS = {
  "--color-bg": "#F4EFE6",
  "--color-ink": "#2B2118",
  "--color-prose": "#4A4036", // body
  "--color-legal": "#4A4036", // trace quote text
  "--color-grayt": "#6F6350", // "muted" role, darkened to pass AA on the bg
  "--color-blue": "#8C6D46", // true accent: arrows, fills, marks (large)
  "--color-blue-text": "#6E5436", // accent-ink: small accent text (contrast-safe)
  "--color-imgbg": "#EDE5D6",
  "--color-stroke": "#E5DCCC",
  "--color-stroke-2": "#D9CDB8",
  // NB: no opaque backgroundColor here. The café base is a separate -z-20 layer
  // below the mesh, so the warm blobs (-z-10) aren't painted over.
};

const TOC_SECTIONS = [
  ["01", "context", "Context"],
  ["02", "gap", "The gap"],
  ["03", "flows", "Flows"],
  ["04", "metaphor", "The metaphor"],
  ["05", "shipped", "What shipped"],
  ["06", "pm", "Scope"],
  ["07", "reflect", "Reflection"],
];

/* ---------- prose scaffolding (prose caps at 760px; media spans 1080) ---------- */
function Eyebrow({ n, icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-2 text-meta font-semibold uppercase tracking-[-0.02em] text-blue-text">
      {Icon && <Icon width={14} height={14} strokeWidth={2} aria-hidden />}
      {n && <span>{n}</span>}
      {children}
    </span>
  );
}
const H2 = ({ children, ...rest }) => (
  <h2 className="mb-4 mt-4 max-w-[820px] text-case-heading font-normal leading-tight tracking-[-0.03em] text-ink" {...rest}>
    {children}
  </h2>
);
const P = ({ children }) => (
  <p className="mb-4 max-w-[65ch] text-body leading-[1.6] text-prose">{children}</p>
);
/* Em: a small caramel bottom-half highlight for the one phrase per paragraph that
   carries the point, the café-warm sibling of ICOI's pink <Hl>. Text darkens to
   ink so the emphasis reads as hierarchy, not just color. */
const Em = ({ children }) => (
  <b
    className="font-medium not-italic text-ink"
    style={{ background: "linear-gradient(transparent 62%, rgba(232,200,143,0.6) 62%)" }}
  >
    {children}
  </b>
);

/* frosted café card: the one material for matrix / stats / reflection */
function Glass({ children, className = "" }) {
  return (
    <div
      className={
        "rounded-2xl border border-white/70 bg-white/60 backdrop-blur-xl " +
        "shadow-[0_12px_36px_-16px_rgba(139,109,70,0.4)] " +
        className
      }
    >
      {children}
    </div>
  );
}

const BEATS = [
  "Open the café. Music is already playing.",
  "Add today's tasks under their subjects.",
  "Start the timer. The machine brews for 25 minutes.",
  "Take the break when the cup is full. Stats track your day.",
];

const STATS = [
  ["9", "people"],
  ["4", "user flows mapped before UI"],
];

export default function LatteLearnCaseStudy() {
  const shippedHeadingRef = useRef(null);

  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView(); // arriving from a skill link: land on that section
    else window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = "LatteLearn · Ivy Jiyou Lee";
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute("content");
    meta?.setAttribute(
      "content",
      "A focus companion app that brings the café study experience home. PM and Design Lead on a 9-person team that shipped a packaged pixel-art desktop app in one academic cycle."
    );
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.setAttribute("content", prevDesc);
    };
  }, []);

  const onSkip = (e) => {
    e.preventDefault();
    document.getElementById("shipped")?.scrollIntoView({ block: "start" });
    requestAnimationFrame(() => shippedHeadingRef.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-prose" style={CAFE_TOKENS}>
      {/* café base color, below the warm mesh */}
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-bg" />
      <CafeMesh />
      <Toc sections={TOC_SECTIONS} />

      {/* content gutter: reserve the fixed TOC rail's column (+32px gap) so the
          centered content never slides under the numerals */}
      <div className="min-[880px]:pl-[256px]">
        <nav className="mx-auto max-w-[1080px] px-8 pt-8">
          <Link to="/" className="text-label text-grayt transition-colors hover:text-ink">
            ← back to home page
          </Link>
        </nav>

        <main id="main" className="mx-auto max-w-[1080px] px-8">
          {/* ================= HERO ================= */}
          <header className="pt-16">
            <div className="grid grid-cols-1 items-start gap-16 min-[880px]:[grid-template-columns:1.2fr_1fr]">
              <div>
                <Eyebrow>Case study</Eyebrow>
                <h1 className="mt-4 text-balance text-page-title font-normal leading-[1.04] tracking-[-0.015em] text-ink">
                  A café you can study in, on your desktop.
                </h1>
                <ProjectTags slug="lattelearn" />
                <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-8">
                  {[
                    ["Role", "Project Manager & UI/UX Designer"],
                    ["Team", "Team Espresso · 9 people (LikeLion US 2024-25)"],
                    ["Duration", "Jan to May 2025"],
                    ["Tools", "Figma, Electron, React, Flask"],
                  ].map(([dt, dd]) => (
                    <div key={dt}>
                      <dt className="mb-1.5 text-meta font-semibold uppercase tracking-[-0.02em] text-grayt">{dt}</dt>
                      <dd className="max-w-[240px] text-label leading-[1.5] text-ink">{dd}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="pt-2">
                <p className="mb-4 text-body leading-[1.6] text-prose">
                  I study better in cafés. There's some noise, other people are working, and I
                  have a reason to stay in my seat. A lot of students lost places like that after
                  COVID.
                </p>
                <p className="mb-6 text-body leading-[1.6] text-prose">
                  LatteLearn is a desktop study app built around one. You add your tasks to the
                  menu board, the espresso machine brews for 25 minutes while you work, and music
                  plays in the background. I managed a team of nine and designed every screen.
                </p>
                <a
                  href="#shipped"
                  onClick={onSkip}
                  className="inline-flex items-center gap-3.5 rounded-full border-[1.5px] border-dashed border-stroke-2 bg-white/50 py-2.5 pl-2.5 pr-6 text-label font-semibold text-ink transition-colors hover:border-solid hover:border-blue"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-blue text-label text-white">
                    ↓
                  </span>
                  Skip to the café
                </a>
              </div>
            </div>

            {/* the Focus screen itself, live: real pomodoro, brew bar, machine loop */}
            <FocusEmbed className="mt-14" />
          </header>

          {/* ================= 01 ================= */}
          <section id="context" className="pt-24">
            <Eyebrow n="01" icon={Community}>Context</Eyebrow>
            <H2>Studying alone is quiet in the wrong way</H2>
            <P>
              Sociologists call the café a "third place": not home, not school. We wanted to see
              what happens if you put one on a desktop, with the timer, the task list, and the
              music all inside one pixel-art room.
            </P>
            <P>
              Team Espresso was nine people with mixed experience. I ran the schedule and owned the
              design.
            </P>
          </section>

          {/* ================= 02 ================= */}
          <section id="gap" className="pt-24">
            <Eyebrow n="02" icon={Table2Columns}>The gap</Eyebrow>
            <H2>Lots of focus tools, none of them a place</H2>
            <P>
              We compared the focus apps our users already knew. Blockers block. Timers time.
              Ambience apps play sound. None of them did ambience, pomodoro, tasks, and stats
              together.
            </P>
            <CompetitorMatrix />
            <P>
              Our own research notes were blunt about our idea too: "simple, cute design: not
              enough differentiation." What held up was that the café is yours. You set it up.
            </P>
          </section>

          {/* ================= 03 ================= */}
          <section id="flows" className="pt-24">
            <Eyebrow n="03" icon={GitFork}>Flows</Eyebrow>
            <H2>I mapped the flows before drawing anything</H2>
            <P>Tasks, timer, customization, music. Each one got a full user flow first.</P>
            <P>
              The timer was the hardest call. Per-task timers would have broken the 25/5 rhythm
              that pomodoro depends on. We kept one timer and added subjects. Tasks sit under a
              subject, and the stats tab counts focus time per subject.
            </P>
            <ZoomFigure
              src={ASSETS + "flows.png"}
              alt="The four LatteLearn user-flow diagrams: tasks, timer, customization, music"
              aspect="2160 / 1168"
              caption="Click to read full-size."
            />
          </section>

          {/* ================= 04 ================= */}
          <section id="metaphor" className="pt-24">
            <Eyebrow n="04" icon={CoffeeCup}>The metaphor</Eyebrow>
            <H2>Every object in the café does something</H2>
            <P>
              The espresso machine is the timer. It brews while you work and the full cup is your
              break.
            </P>
            <P>
              The menu board is the task list. Subjects are sections, tasks are today's items, and
              finishing one crosses it off.
            </P>
            <P>
              The room is the music player. We picked royalty-free tracks for the café playlist.
            </P>

            <Slot
              variant="wide"
              src={ASSETS + "lofi-vs-cafe.png"}
              alt="Lo-fi wireframe beside the café prototype, same layout"
              className="my-8 aspect-[1467/1024]"
              label={"[ SLOT ] lo-fi wireframe vs café prototype\nsame layout, before/after personality"}
            />
            <P>
              The lo-fi wireframes had no café in them at all. I added it after the structure
              worked.
            </P>
          </section>

          {/* ================= 05 ================= */}
          <section id="shipped" className="pt-24">
            <Eyebrow n="05" icon={Rocket}>What shipped</Eyebrow>
            <H2 ref={shippedHeadingRef} tabIndex={-1}>
              One study session
            </H2>
            <P>
              It shipped as a packaged Electron app with a React frontend and a Flask backend.
            </P>

            {/* scripted stageshow walkthrough of one session + the four beats as
                a static numbered rail: beside the demo on desktop, stacked
                below on narrow. */}
            <div className="my-10 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.6fr_1fr]">
              <SessionDemo />
              <ol className="flex flex-col gap-6">
                {BEATS.map((b, i) => (
                  <li key={b} className="flex gap-4">
                    <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border-[1.5px] border-stroke-2 bg-white/60 text-label font-semibold text-blue-text backdrop-blur-xl">
                      {i + 1}
                    </span>
                    <p className="m-0 mt-1 min-w-0 flex-1 text-body leading-[1.55] text-ink">{b}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          {/* ================= 06 ================= */}
          <section id="pm" className="pt-24">
            <Eyebrow n="06" icon={StatsReport}>Scope</Eyebrow>
            <H2>We cut mobile</H2>
            <P>
              The early pitch had desktop and mobile apps. Mobile made sense, since students are on
              their phones all day. But with nine people of mixed experience, two platforms would
              have meant shipping neither.
            </P>
            <P>We scoped to one React app packaged with Electron. Mobile went on the roadmap.</P>
            <Glass className="my-8 p-6">
              <div className="grid grid-cols-2 gap-6">
                {STATS.map(([big, small]) => (
                  <div key={small}>
                    <b className="block text-[40px] font-normal leading-none tabular-nums text-blue">{big}</b>
                    <span className="mt-2 block text-label leading-[1.5] text-prose">{small}</span>
                  </div>
                ))}
              </div>
            </Glass>
          </section>

          {/* ================= 07 ================= */}
          <section id="reflect" className="pt-24">
            <Eyebrow n="07" icon={LightBulb}>Reflection</Eyebrow>
            <H2>What I learned</H2>
            <P>Cutting scope early hurt, and it's the reason we finished.</P>
            <P>The café only worked because the flows came first.</P>
            <P>Next I'd want account sync, mobile, and shared study rooms.</P>
          </section>
        </main>

        <footer className="mx-auto max-w-[1080px] px-8 pb-16 pt-24">
          <div className="h-px bg-stroke" />
          <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            {/* GitHub elevated to the primary action, an accent button with the
                logo, since the shipped, packaged code is the headline proof. */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://github.com/Jaeminp2/LatteLearn"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full bg-blue px-5 py-2.5 text-label font-semibold text-white shadow-[0_12px_28px_-12px_rgba(139,109,70,0.75)] transition-transform hover:-translate-y-0.5"
              >
                <GithubCircle width={18} height={18} strokeWidth={2} aria-hidden />
                View the code on GitHub
              </a>
            </div>
            <a href="/#projects" className="m-0 text-label text-blue-text underline underline-offset-2">
              ← back to all work
            </a>
          </div>
          <SeeNext current="lattelearn" />
        </footer>
      </div>
    </div>
  );
}
