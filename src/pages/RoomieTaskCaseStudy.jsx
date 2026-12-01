import { useEffect, useRef } from "react";
import ProjectTags from "../components/case/ProjectTags";
import { Link } from "react-router-dom";
import { ChatLines, Home, Wallet, Notes } from "iconoir-react";
import SageMesh from "../components/roomietask/SageMesh";
import GroupChat from "../components/roomietask/GroupChat";
import Toc from "../components/icoi/Toc";
import Slot from "../components/icoi/Slot";
import ZoomFigure from "../components/icoi/ZoomFigure";
import SeeNext from "../components/SeeNext";

/* RoomieTask case study — third sibling of the ICOI and LatteLearn pages. Same
   architecture (TOC scrollspy rail, skip button, Slot placeholders, section
   scaffolding, inline footer), reusing the shared ICOI components (Toc, Slot).
   Unlike LatteLearn, this page does NOT override the design tokens: it uses the
   standard site skin verbatim (paper, ink, muted, blue, stroke). The ONLY
   per-page difference is the green mesh (SageMesh). Copy is verbatim from the
   Figma frame "RoomieTask Case Study / Desktop — 1440" (node 167:15); the three
   bracketed flags ([ CONFIRM ROLE ], [ CONFIRM ], [ MISSING: ... ]) are
   intentional and preserved. */

const ASSETS = "/case/roomietask/";

/* Olive/cream skin — grabbed from the RoomieTask style guide's olive set and
   layered over the site's shared token names (same mechanism as LatteLearn's
   café tokens), so every reused component (Toc, Slot) renders warm-olive without
   a per-page fork. --color-blue is the true olive accent for fills/large glyphs;
   --color-blue-text is a deeper olive for small text to keep contrast on cream. */
const OLIVE_TOKENS = {
  "--color-bg": "#EFEDE0", // cream base
  "--color-ink": "#282A1C", // near-black olive
  "--color-prose": "#454636", // body
  "--color-legal": "#454636",
  "--color-grayt": "#6A6B54", // "muted" role, darkened to pass AA on cream
  "--color-blue": "#6B7538", // true olive accent — fills, marks (large)
  "--color-blue-text": "#565E2A", // accent-ink — small olive text (contrast-safe)
  "--color-imgbg": "#E6E3D3",
  "--color-stroke": "#DBD7C4",
  "--color-stroke-2": "#CAC5A9",
  // NB: no opaque backgroundColor here — the cream base is a separate -z-20 layer
  // below the mesh, so the olive blobs (-z-10) aren't painted over.
};

const TOC_SECTIONS = [
  ["01", "context", "Context"],
  ["02", "research", "Research"],
  ["03", "tried", "Workarounds"],
  ["04", "foundso", "Responses"],
  ["05", "testing", "Testing"],
  ["06", "app", "The app"],
  ["07", "reflect", "Reflection"],
];

/* ---------- prose scaffolding (prose caps at 760px; media spans 1080) ---------- */
function Eyebrow({ n, children }) {
  return (
    <span className="inline-flex items-center gap-2 text-meta font-semibold uppercase tracking-[-0.02em]">
      {n && <span aria-hidden="true" className="text-stroke-2">{n}</span>}
      {children && <span className="font-semibold text-blue-text">{children}</span>}
    </span>
  );
}
const H2 = ({ children, ...rest }) => (
  <h2 className="mb-4 mt-4 max-w-[880px] text-balance text-case-heading font-normal leading-tight tracking-[-0.03em] text-ink" {...rest}>
    {children}
  </h2>
);
const H3 = ({ children }) => (
  <h3 className="mb-1 mt-4 text-[18px] font-semibold text-ink">{children}</h3>
);
const P = ({ children }) => (
  <p className="mb-4 max-w-[65ch] text-body leading-[1.6] text-prose">{children}</p>
);

const RIVALS = [
  [ChatLines, "Group chats", "Nothing is tracked, and it scrolls away."],
  [Home, "Flatastic", "Finished chores don't show clearly on the main dashboard."],
  [Wallet, "Splitwise", "Handles money, but not chores or supplies."],
  [Notes, "Whiteboards", "Easy to write on, easy to ignore, no reminders."],
];

/* insight → design response, one line each */
const CHANGES = [
  ["Confirmation states after every action", "toasts, updated task states, button feedback."],
  ["Explicit affordances", "editable, required, and prefilled fields each look like what they are."],
  ["Balance summary moved above the transaction list", "the page leads with what people open it for."],
  ["Stronger card contrast on the dashboard", "important things look important."],
  ["Consistent add button placement", "one position, every screen."],
  ["Persistent home navigation", "you can always find your way back."],
];

const BEATS = [
  { t: "Join your household", d: "Onboarding into a shared home: fair chores, gentle reminders, shared supplies.", img: "beat-1.png" },
  { t: "See whose turn it is", d: "Chores with rotation and visible contributions, no one keeps score alone.", img: "beat-2.png" },
  { t: "Split without the awkward", d: "Expenses with the balance above transactions, settled transparently.", img: "beat-3.png" },
  { t: "Never run out, never nag", d: "Shared supplies and gentle nudges that flag overdue tasks until done.", img: "beat-4.png" },
];

export default function RoomieTaskCaseStudy() {
  const appHeadingRef = useRef(null);

  useEffect(() => {
    const target = window.location.hash && document.getElementById(window.location.hash.slice(1));
    if (target) target.scrollIntoView(); // arriving from a skill link: land on that section
    else window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = "RoomieTask · Ivy Jiyou Lee";
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute("content");
    meta?.setAttribute(
      "content",
      "A mobile home base for shared living, designed from research into why roommate friction stays invisible. UX research and usability testing across surveys, interviews, affinity mapping, and moderated testing."
    );
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.setAttribute("content", prevDesc);
    };
  }, []);

  const onSkip = (e) => {
    e.preventDefault();
    document.getElementById("app")?.scrollIntoView({ block: "start" });
    requestAnimationFrame(() => appHeadingRef.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden text-prose" style={OLIVE_TOKENS}>
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-bg" />
      <SageMesh />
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
                <h1 className="mt-4 text-page-title font-normal leading-[1.06] tracking-[-0.015em] text-ink">
                  Roommates don't fight about chores. They go quiet.
                </h1>
                <ProjectTags slug="roomietask" />
                <dl className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-8">
                  {[
                    ["Role", "UX Researcher", false],
                    [
                      "Scope",
                      "Chores flow (list, creation, assignment, completion states) · Research operations (task plan, session template, milestone structure) · Design system alignment across three designers",
                      true,
                    ],
                    ["Team", "Team of six", false],
                    ["Duration", "10 weeks · Spring 2026", false],
                    ["Tools", "Figma, FigJam", false],
                  ].map(([dt, dd, wide]) => (
                    <div key={dt} className={wide ? "sm:col-span-2" : undefined}>
                      <dt className="mb-1.5 text-meta font-semibold uppercase tracking-[-0.02em] text-grayt">{dt}</dt>
                      <dd className={(wide ? "max-w-[560px]" : "max-w-[260px]") + " text-label leading-[1.5] text-ink"}>{dd}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div className="pt-2">
                <p className="mb-4 text-body leading-[1.55] text-ink">
                  We surveyed 41 people about living with roommates. 34 of them currently do. I
                  expected stories about arguments. What we got was silence: 30 of those 34 said
                  they just do the undone chore themselves and never mention it.
                </p>
                <p className="mb-6 text-body leading-[1.55] text-ink">
                  So the problem wasn't conflict. It was that nobody could see who was doing what.
                  RoomieTask is a mobile app for chores, expenses, and supplies, designed around
                  that one finding.
                </p>
                <a
                  href="#app"
                  onClick={onSkip}
                  className="inline-flex items-center gap-3.5 rounded-full border-[1.5px] border-dashed border-stroke-2 bg-white/50 py-2.5 pl-2.5 pr-6 text-label font-semibold text-ink transition-colors hover:border-solid hover:border-blue"
                >
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-blue text-label text-white">
                    ↓
                  </span>
                  Skip to the app
                </a>
              </div>
            </div>

            <Slot
              variant="wide"
              bare
              src={ASSETS + "hero.png"}
              alt="RoomieTask mobile screens: Home with chores due and reminders, Chores with rotation, and Expenses with balances"
              className="mt-14 aspect-[930/537]"
              label={"[ HERO SLOT ] RoomieTask mobile screens · 3-up phone lineup on sage"}
            />
          </header>

          {/* ================= 01 ================= */}
          <section id="context" className="pt-6">
            <Eyebrow n="01">Context</Eyebrow>
            <H2>When household responsibilities pile up, there's no shared place to land them.</H2>
            {/* the original problem statement, verbatim */}
            <blockquote className="my-6 max-w-[760px] rounded-r-xl border border-l-[3px] border-stroke border-l-blue bg-white px-7 py-6">
              <p className="m-0 text-body italic leading-[1.65] text-legal">
                "As a person living with roommates, when household responsibilities pile up, it is
                frustrating to stay on top of chores, expenses, and shared supplies because there is
                no central place to coordinate and communication gets lost in group chats."
              </p>
              <footer className="mt-3 text-label text-grayt">The problem statement we committed to.</footer>
            </blockquote>
          </section>

          {/* ================= 02 ================= */}
          <section id="research" className="pt-24">
            <Eyebrow n="02">Research</Eyebrow>
            <H2>The person doing the work is the only one who knows</H2>
            <P>Three things came out of the survey.</P>
            <P>
              Most people absorb the problem. 30 of 34 do the task themselves rather than bring it
              up, so the roommate causing it often has no idea.
            </P>
            <P>
              Talking works for some people and not at all for others. Some rated it 5 out of 5.
              Others said it does nothing.
            </P>
            <P>
              Reminders get ignored. Over 40% rely on them, and they told us the reminders are
              forgotten anyway.
            </P>

            <H3>Sorting 19 pain points</H3>
            <P>
              I ran the affinity mapping session. 19 pain points from the surveys and interviews
              went up as notes and I grouped them. 12 were about unequal effort. 4 were about
              tracking. Only 3 were about awkward conversations.
            </P>
            <P>
              That surprised me. I assumed the hard part was talking. It turned out the hard part
              was fairness, so every screen had to answer that first.
            </P>
            <ZoomFigure
              src={ASSETS + "affinity-map.png"}
              alt="Affinity map: nineteen research pain points clustered into Unequal effort, Tracking breakdowns, and Awkward communication, each with a written design response"
              aspect="1886 / 1206"
              caption="Click to zoom."
            />

          </section>

          {/* ================= 03 ================= */}
          <section id="tried" className="pt-24">
            <Eyebrow n="03">Workarounds</Eyebrow>
            <H2>Everyone had already built a workaround</H2>
            <div className="my-6 grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
              {RIVALS.map(([Icon, k, body]) => (
                <div key={k} className="rounded-2xl border border-stroke bg-white px-5 py-6">
                  <Icon width={22} height={22} strokeWidth={1.8} className="mb-3 text-blue" aria-hidden />
                  <p className="text-label font-semibold tracking-[0.12em] text-blue-text">{k}</p>
                  <p className="mt-3 text-body leading-[1.6] text-prose">{body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* ================= 04 ================= */}
          <section id="foundso" className="pt-24">
            <Eyebrow n="04">Responses</Eyebrow>
            <H2>What they said, and what we built</H2>
            <GroupChat />
            <p className="mt-3 text-caption text-grayt">Paraphrased from survey responses.</p>
          </section>

          {/* ================= 05 ================= */}
          <section id="testing" className="pt-24">
            <Eyebrow n="05">Testing</Eyebrow>
            <H2>"Did I do it?"</H2>
            <P>
              We ran 5 moderated sessions in May 2026. People finished 23 of 25 tasks, which sounds
              great. But 4 of 5 participants completed a task correctly and then weren't sure they
              had.
            </P>
            <P>Nothing on screen told them it worked.</P>
            <P>
              Everyone also tried to tap fields that were prefilled or inactive. They looked
              editable, so people assumed they were.
            </P>
            <P>
              Both failed tasks were on the dashboard. One participant couldn't find her way back
              to it and gave up.
            </P>

            <H3>What we changed</H3>
            <ul className="my-4 max-w-[760px] space-y-3 text-body leading-[1.6] text-prose">
              {CHANGES.map(([b, d]) => (
                <li key={b} className="flex gap-3">
                  <span aria-hidden className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-blue" />
                  <span><b className="font-semibold text-ink">{b}:</b> {d}</span>
                </li>
              ))}
            </ul>

          </section>

          {/* ================= 06 ================= */}
          <section id="app" className="pt-24">
            <Eyebrow n="06">The app</Eyebrow>
            <H2 ref={appHeadingRef} tabIndex={-1}>
              The app
            </H2>
            <P>Four jobs in one place: chores, expenses, supplies, reminders.</P>

            {/* hero 3-up stands in until the app recording is exported */}
            <Slot
              variant="wide"
              bare
              src={ASSETS + "hero.png"}
              alt="RoomieTask mobile screens: Home with chores due and reminders, Chores with rotation, and Expenses with balances"
              className="my-8 aspect-[930/537]"
              label={"[ APP RECORDING ] RoomieTask walkthrough · Chores, Expenses, Supplies, Reminders"}
            />

            <div className="my-8 flex flex-col gap-8">
              {BEATS.map((b, i) => (
                <div key={b.t} className="flex gap-5">
                  <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border-[1.5px] border-stroke-2 bg-white text-label font-semibold text-blue-text">
                    {i + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="mt-1 text-[18px] font-semibold text-ink">{b.t}</h3>
                    <p className="mb-0 mt-2 max-w-[760px] text-body leading-[1.6] text-prose">{b.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* ================= 07 ================= */}
          <section id="reflect" className="pt-24">
            <Eyebrow n="07">Reflection</Eyebrow>
            <H2>What I'd tell myself at the start</H2>
            <P>
              Test earlier. 4 of 5 people doubted a task they got right. I would not have found
              that by looking at the screens.
            </P>
            <P>
              We designed every screen and forgot the way back. Both failed tasks were navigation.
              Home is now one tap from anywhere.
            </P>
          </section>
        </main>

        <footer className="mx-auto max-w-[1080px] px-8 pb-16 pt-24">
          <div className="h-px bg-stroke" />
          <SeeNext current="roomietask" />
          <p className="pt-10 text-label text-grayt">
            <a href="/#projects" className="text-blue-text hover:underline">
              ← back to all work
            </a>
          </p>
        </footer>
      </div>
    </div>
  );
}
