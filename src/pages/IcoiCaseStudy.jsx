import { forwardRef, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import CaseBlobs from "../components/icoi/CaseBlobs";
import Toc from "../components/icoi/Toc";
import Slot from "../components/icoi/Slot";
import BylawTrace, { Hl } from "../components/icoi/BylawTrace";
import VerdictTable from "../components/icoi/VerdictTable";
import StateMachine from "../components/icoi/StateMachine";
import BeforeSheet from "../components/icoi/BeforeSheet";
import BylawsTable from "../components/icoi/BylawsTable";
import { Sponsor } from "../components/icoi/TechStack";
import ShippedFeatures from "../components/icoi/ShippedFeatures";
import ZoomFigure from "../components/icoi/ZoomFigure";
import ActivityLog from "../components/icoi/ActivityLog";
import FamilyModalDemo from "../components/icoi/FamilyModalDemo";
import SeeNext from "../components/SeeNext";
import {
  Book,
  Table,
  GitFork,
  ClockRotateRight,
  Rocket,
  LightBulb,
  MultiWindow,
} from "iconoir-react";

const ASSETS = "/case/icoi/";

/* ICOI red skin: the shipped admin UI's crimson replaces the portfolio blue on
   this page only, via the shared token names (same mechanism as LatteLearn's
   café and RoomieTask's olive skins). --color-blue drives fills (pills, skip
   circle); --color-blue-text is the deeper contrast-safe stop for small text
   (eyebrows, links, TOC). Semantic status-ramp tokens are untouched. */
const ICOI_TOKENS = {
  "--color-blue": "#B3282D",
  "--color-blue-text": "#9E2227",
};

/* ---------- small prose helpers (prose caps at 760px; media spans 1080) ---------- */
function Eyebrow({ n, icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-2 text-label font-semibold uppercase tracking-[-0.02em] text-blue-text">
      {Icon && <Icon width={14} height={14} strokeWidth={2} aria-hidden />}
      {n && <span>{n}</span>}
      {children}
    </span>
  );
}
// forwardRef so the skip link can move focus to the "What shipped" heading
const H2 = forwardRef(function H2({ children, ...rest }, ref) {
  return (
    <h2 ref={ref} className="mb-4 mt-4 max-w-[760px] text-balance text-[28px] font-normal leading-tight tracking-[-0.03em]" {...rest}>
      {children}
    </h2>
  );
});
const H3 = ({ children }) => (
  <h3 className="mb-2 mt-8 max-w-[760px] text-balance text-[18px] font-semibold">{children}</h3>
);
const P = ({ children }) => (
  // body caps at a 65ch reading measure so lines don't run the full
  // media width; text-pretty keeps the last line from dropping a lone orphan word
  <p className="mb-4 max-w-[65ch] text-body leading-[1.6] text-prose">{children}</p>
);

export default function IcoiCaseStudy() {
  const shippedHeadingRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    const prevTitle = document.title;
    document.title = "ICOI Membership System · Ivy Jiyou Lee";
    const meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute("content");
    meta?.setAttribute(
      "content",
      "A 500+ member nonprofit ran on Google Forms and a spreadsheet that contradicted its own legal bylaws. Frontend lead and sole designer on the React system that now runs ICOI's daily operations."
    );
    return () => {
      document.title = prevTitle;
      if (meta && prevDesc != null) meta.setAttribute("content", prevDesc);
    };
  }, []);

  const onSkip = () => {
    // let the anchor smooth-scroll; also move focus to the heading for screen readers
    requestAnimationFrame(() => shippedHeadingRef.current?.focus({ preventScroll: true }));
  };

  return (
    <div className="relative overflow-x-hidden" style={ICOI_TOKENS}>
      <CaseBlobs />
      <Toc />

      {/* Content gutter: reserve the fixed TOC rail's column (+32px gap) at the
          widths where the rail is shown, so the centered content never slides
          under the numerals. Content re-centers within the remaining band. */}
      <div className="min-[880px]:pl-[256px]">
      <nav className="mx-auto max-w-[1080px] px-8 pt-8">
        <Link to="/" className="text-label text-grayt transition-colors hover:text-ink">
          ← back to home page
        </Link>
      </nav>

      <main id="main" className="mx-auto max-w-[1080px] px-8">
        {/* ================= HERO ================= */}
        <header className="pt-16">
          {/* Mobile stacks by importance (headline, lede, proof, then metadata);
              at 880px+ the grid areas restore headline + metadata left, lede right. */}
          <div className="grid grid-cols-1 gap-y-10 min-[880px]:items-start min-[880px]:gap-x-16 min-[880px]:[grid-template-areas:'head_side'_'meta_side'] min-[880px]:[grid-template-columns:1.2fr_1fr] min-[880px]:[grid-template-rows:auto_1fr]">
            <div className="min-[880px]:[grid-area:head]">
              <Eyebrow>Case study</Eyebrow>
              <h1 className="mt-4 text-balance text-[clamp(44px,6.5vw,76px)] font-normal leading-[1.04] tracking-[-0.015em]">
                500 members, 27 pages of bylaws, and a spreadsheet that disagreed with them.
              </h1>
            </div>

            <div className="pt-2 min-[880px]:[grid-area:side]">
              <p className="mb-4 text-[18px] leading-[1.6] text-prose">
                The Islamic Center of Irvine tracked 500+ members with Google Forms and a shared
                spreadsheet. The rules for membership were in a legal document. The spreadsheet
                didn't follow it, and nobody had noticed.
              </p>
              <p className="mb-6 text-[18px] leading-[1.6] text-prose">
                I led the design in Figma and the React frontend. The system is in production now.
              </p>
              <a
                href="#shipped"
                onClick={onSkip}
                className="inline-flex items-center gap-3.5 rounded-full border-[1.5px] border-dashed border-stroke-2 bg-white/50 py-2.5 pl-2.5 pr-6 text-label font-semibold text-ink transition-colors hover:border-solid hover:border-blue"
              >
                <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full bg-blue text-label text-white">
                  ↓
                </span>
                Skip to what shipped
              </a>
            </div>

            <dl className="grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-8 min-[880px]:[grid-area:meta]">
              {[
                ["Role", "UI/UX Lead"],
                ["Sponsor", <Sponsor key="sp" />],
                ["Duration", "Jan to Jun 2026 · 8 two-week sprints"],
                ["Tools", "Figma, React, Tailwind CSS, Vite"],
              ].map(([dt, dd]) => (
                <div key={dt}>
                  <dt className="mb-2 text-label font-semibold uppercase tracking-[-0.02em] text-grayt">{dt}</dt>
                  <dd className="text-label leading-[1.5]">{dd}</dd>
                </div>
              ))}
            </dl>
          </div>

          <Slot
            variant="wide"
            src={ASSETS + "hero-poster.jpg"}
            video="/videos/icoi-case-study.mp4"
            className="mt-8"
            label={"[ HERO SLOT ]\nlive portal dashboard · screenshot or 8s screen recording\nshow real UI, not a mockup frame"}
          />
        </header>

        {/* ================= 01 ================= */}
        <section id="context" className="pt-24">
          <Eyebrow n="01" icon={Book}>Context</Eyebrow>
          <H2>The rules were written for lawyers</H2>
          <P>
            Who can join, who can vote, and who gets suspended at ICOI isn't up to staff. It's
            written into the bylaws, 27 pages last signed in 2024.
          </P>
          <P>
            In practice, a few volunteers typed status changes into spreadsheet cells by hand. My
            job was to make the interface follow the document so the volunteers didn't have to
            remember it.
          </P>
          <P>
            We were a five-person capstone team. We met with ICOI every week to go through the
            bylaws and their workflows, and showed them a working build every two-week sprint.
          </P>
          <BylawsTable />
        </section>

        {/* ================= 02 ================= */}
        <section id="before" className="pt-24">
          <Eyebrow n="02" icon={Table}>The spreadsheet</Eyebrow>
          <H2>The dropdown didn't match the bylaws</H2>
          <P>
            This is the tracker the client gave us, with the data recreated for privacy. Compare
            the status column to what the bylaws define.
          </P>
          <BeforeSheet />
          <VerdictTable />
        </section>

        {/* ================= 03 ================= */}
        <section id="rules" className="pt-24">
          <Eyebrow n="03" icon={GitFork}>Rules to screen</Eyebrow>
          <H2>One section, from legal text to screen</H2>
          <P>Section 3.4 was the hardest part to translate. This is how I worked through it.</P>

          <BylawTrace
            grid
            excerpts={[
              {
                cite: "BYLAWS §3.4.A · SUSPENSION OF MEMBERSHIP",
                quote: (
                  <>
                    "Voting rights and benefits are suspended after{" "}
                    <Hl>three (3) months of non-payment</Hl>... Payment of all past due membership dues in
                    full <Hl>within six (6) months</Hl> of suspension allows suspended members to be
                    re-instated immediately."
                  </>
                ),
              },
              {
                cite: "BYLAWS §3.4.B · AUTOMATIC TERMINATION",
                quote: (
                  <>
                    "...terminated members may submit an application for reinstatement and, if qualified,
                    may be reinstated <Hl>with original seniority date</Hl> provided he/she pays all past
                    due arrears in full."
                  </>
                ),
              },
              {
                cite: "BYLAWS §3.4.C · TERMINATION BY BOARD",
                quote: (
                  <>
                    "...the terminated member may apply for a separate,{" "}
                    <Hl>new membership (not a reinstatement)</Hl> and, if qualified, may obtain new Active
                    Member status with a <Hl>new seniority date</Hl>."
                  </>
                ),
              },
            ]}
            means={[
              <>
                Suspension happens on a timer. It depends on payment dates, so the system calculates
                it. Nobody types "suspended".
              </>,
              <>
                "Terminated" means two different things. One kind lets you come back with your
                original seniority. The other makes you start over. So the data model stores which
                kind, and seniority date is its own field.
              </>,
            ]}
          />

          <StateMachine />

          <P>
            All of this led to one decision. Admins never pick a status from a dropdown. They
            record what happened (a payment, an approval, a board vote) and the system works out
            the status, the countdowns, and the warnings.
          </P>
        </section>

        {/* ================= 04 ================= */}
        <section id="modals" className="pt-24">
          <Eyebrow n="04" icon={MultiWindow}>Family model</Eyebrow>
          <H2>"Add a family member" turned out to be two features</H2>
          <P>
            A spouse holds their own membership, so you need to link two existing members. A child
            under 18 holds no membership, so there's nothing to link. I only found this by reading
            the bylaws again.
          </P>

          <ZoomFigure
            src="/work/icoi/family-modal-exploration.webp"
            alt="Annotated Figma exploration board for the add-family-member modal, showing the spouse and child branches"
            caption="My working file: one modal, two branches. Spouse can link an existing member. Child can only be created new."
          />

          <P>The relation field ended up deciding what the modal can do.</P>
          <FamilyModalDemo />
        </section>

        {/* ================= 05 AUDIT TRAIL ================= */}
        <section id="log" className="pt-24">
          <Eyebrow n="05" icon={ClockRotateRight}>Audit trail</Eyebrow>
          <H2>The bylaws require a paper trail</H2>
          <BylawTrace
            excerpts={[
              {
                cite: "BYLAWS §4.19.D · MEMBERSHIP COMMITTEE",
                quote: (
                  <>
                    "...maintaining a membership book of all members...{" "}
                    <Hl>recording therein the fact and date of termination</Hl>, if any, of the membership
                    of any such member."
                  </>
                ),
              },
            ]}
            means={
              <>
                The bylaws require a dated record of every membership change, and appeals depend on
                it. So the activity log was a requirement from the start.
              </>
            }
          />
          <P>
            One feed has to hold payments, status changes, edits, approvals, and board actions, and
            still be readable for a volunteer who checks it once a month. I gave each type of
            action its own color so you can scan it.
          </P>
          <ActivityLog />
        </section>

        {/* ================= 06 WHAT SHIPPED ================= */}
        <section id="shipped" className="pt-24">
          <Eyebrow n="06" icon={Rocket}>What shipped</Eyebrow>
          <H2 ref={shippedHeadingRef} tabIndex={-1}>
            What shipped
          </H2>
          <P>
            Five screens on one data model. Every number an admin sees is calculated from the same
            records.
          </P>
          <ShippedFeatures />

          {/* clear break: the expo is a distinct closing beat, not part of the
              interactive walkthrough, so give it a hairline rule + generous space */}
          <div className="mt-16 border-t border-stroke pt-8">
            <H3>UCI ICS Expo</H3>
            <P>We presented the finished system at the UCI ICS Project Expo 2026.</P>
            <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
            {[
              ["expo-booth.jpg", "Our EXPO poster and our booth, presenting."],
              ["expo-team.jpg", "The five of us at team bonding, grabbing coffee :)"],
            ].map(([img, alt]) => (
              <figure key={img} className="m-0">
                <Slot
                  variant="photo"
                  src={ASSETS + img}
                  alt={alt}
                  className="m-0 aspect-[3/2]"
                  label={`[ SLOT ] ${img}`}
                />
                <figcaption className="mt-2 text-pretty text-label leading-[1.5] text-grayt">
                  {alt}
                </figcaption>
              </figure>
            ))}
            </div>
          </div>
        </section>

        {/* ================= 07 ================= */}
        <section id="reflect" className="pt-24">
          <Eyebrow n="07" icon={LightBulb}>Reflection</Eyebrow>
          <H2>What I'd do differently</H2>
          <P>
            Ask for the governing document first. The client's own words had drifted from their
            bylaws, and the feature list wouldn't have shown me that.
          </P>
          <P>If a rule can be calculated, calculate it. Any status a person types goes stale.</P>
          <P>
            My first version let admins hand-edit status to catch the system's mistakes. I had it
            backwards. Nobody memorizes 27 pages of rules. I made status read-only and we fixed the
            rules instead.
          </P>
        </section>
      </main>

      <footer className="mx-auto max-w-[1080px] px-8 pb-16 pt-24">
        <div className="h-px bg-stroke" />
        <SeeNext current="icoi" />
        <p className="pt-10 text-label text-grayt">
          <a href="/#projects" className="text-blue-text">← back to all work</a>
        </p>
      </footer>
      </div>
    </div>
  );
}
