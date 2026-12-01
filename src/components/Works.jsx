import { useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "react-router-dom";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import { Eye } from "iconoir-react";
import RuneIcon from "./RuneIcon";
import SectionLabel from "./SectionLabel";
import { SELECTED_WORK } from "../data/projects";
import usePauseOffscreen from "../hooks/usePauseOffscreen";

function Cover({ src, video, alt, position }) {
  // `position` sets object-position for cards whose media needs a nudge away
  // from the default center crop (e.g. a taller-than-card video).
  const videoRef = usePauseOffscreen();
  const style = position ? { objectPosition: position } : undefined;
  if (video) {
    return (
      <video
        ref={videoRef}
        src={video}
        poster={src}
        autoPlay
        loop
        muted
        playsInline
        style={style}
        className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
      />
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      decoding="async"
      style={style}
      onError={(e) => (e.currentTarget.style.display = "none")}
      className="relative h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
    />
  );
}

// hover-capable, fine pointer only — skip the cursor label on touch devices
const CAN_HOVER =
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches;

function WorkCard({ p, dimmed }) {
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 350, damping: 30, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 350, damping: 30, mass: 0.4 });

  const moveTo = (e) => {
    mx.set(e.clientX + 16);
    my.set(e.clientY + 16);
  };
  const handleEnter = (e) => {
    moveTo(e);
    sx.jump(e.clientX + 16);
    sy.jump(e.clientY + 16);
    setHovered(true);
  };

  // a brewing project has no case study yet: its card is a plain tile, not a link
  const isInternal = !p.external && p.href.startsWith("/work");
  const Wrapper = p.brewing ? "div" : isInternal ? Link : "a";
  const wrapperProps = p.brewing
    ? {}
    : isInternal
      ? { to: p.href }
      : { href: p.href, target: "_blank", rel: "noreferrer" };

  return (
    <motion.div
      onMouseEnter={CAN_HOVER ? handleEnter : undefined}
      onMouseMove={CAN_HOVER ? moveTo : undefined}
      onMouseLeave={CAN_HOVER ? () => setHovered(false) : undefined}
      animate={{ opacity: dimmed ? 0.35 : 1, scale: dimmed && !reduce ? 0.98 : 1 }}
      className="h-full"
      whileHover={reduce ? {} : { y: -8 }}
      transition={{ type: "spring", stiffness: 260, damping: 20, opacity: { duration: 0.22 } }}
    >
      <Wrapper
        {...wrapperProps}
        className="glass group flex h-full flex-col rounded-[32px] p-6 card-hover"
      >
        <div
          className="relative aspect-[592/360] overflow-hidden rounded-lg border border-imgbg bg-white"
          style={p.thumb ? { backgroundColor: p.thumb } : undefined}
        >
          <span className="absolute inset-0 flex items-center justify-center text-[12px] font-semibold text-white/80 mix-blend-difference">
            COVER - {p.title.toUpperCase()}
          </span>
          <Cover src={p.cover} video={p.video} alt={p.title + " cover"} position={p.coverPosition} />
          <span className="pointer-events-none absolute inset-0 bg-white opacity-0 transition-opacity duration-300 group-hover:opacity-30" />
        </div>
        <p className="mt-5 text-meta font-semibold uppercase tracking-[-0.02em] text-grayt">{p.label}</p>
        <h3 className="mt-2 text-card-title font-normal leading-[1.15] decoration-1 underline-offset-4 group-hover:underline">{p.title}</h3>
        <p className="mt-3 text-balance text-body leading-[1.55] text-ink/90">{p.desc}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-3 pt-5">
          <span className="text-label font-medium text-grayt">{p.tags.join(" · ")}</span>
          {p.brewing ? (
            /* text-only pill: 8 top/bottom, 20 sides */
            <span className="rounded-full border border-rule bg-white px-5 py-2 text-label font-semibold text-grayt">
              Case study coming
            </span>
          ) : (
            <span className="inline-flex items-center gap-[10px] rounded-full bg-ink py-2 pl-2 pr-5 text-label font-semibold text-white transition-transform group-hover:-translate-y-0.5">
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                <RuneIcon id="arrows-arrow-up-right" size={16} className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </span>
              View
            </span>
          )}
        </div>
      </Wrapper>

      {CAN_HOVER &&
        createPortal(
          <AnimatePresence>
            {hovered && (
              <motion.div
                style={{ x: reduce ? mx : sx, y: reduce ? my : sy, top: 0, left: 0 }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.18, ease: "easeOut" }}
                className="pointer-events-none fixed z-[60] inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-caption font-semibold text-white shadow-[0_8px_24px_rgba(11,14,20,0.35)]"
              >
                <Eye width={13} height={13} strokeWidth={2.2} aria-hidden />
                {p.brewing ? "Case study coming" : "View case study"}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </motion.div>
  );
}

export default function Works() {
  return (
    <section id="projects" className="relative mx-auto w-full max-w-[1200px] px-8">
      <SectionLabel icon="glass-folder" hue="tangerine">Selected works</SectionLabel>
      <h2 className="mt-4 max-w-3xl text-section-title font-normal leading-[1.15]">
        Designed, built, and shipped.
      </h2>

      <div className="mt-12 grid auto-rows-fr grid-cols-1 gap-8 md:grid-cols-2">
        {SELECTED_WORK.map((p) => (
          <WorkCard key={p.slug} p={p} />
        ))}
      </div>
    </section>
  );
}
