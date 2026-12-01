import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SectionLabel from "./SectionLabel";
import RuneIcon from "./RuneIcon";
import { SKILLS } from "../data/skills";
import { BIO } from "../data/site";

/* Polaroid stack that fans out on hover AND lets you grab and drag each card.
   Two nested layers keep the two gestures from fighting over the same transform:
   the OUTER layer owns the hover-fan (x/y from the `fan` variant), the INNER
   layer owns `drag`. Grabbing a card lifts it to the front. */
const PHOTOS = [
  { src: "/polaroid3.jpg", rotate: -9, x: 0, y: 60, fan: { rotate: -16, x: -56, y: 36 } },
  { src: "/polaroid2.jpg", rotate: 8, x: 120, y: 40, fan: { rotate: 16, x: 186, y: 16 } },
  { src: "/polaroid1.jpg", rotate: -2, x: 60, y: 100, fan: { rotate: 0, x: 64, y: 120 } },
];

function Polaroid({ photo, z, reduce, onLift }) {
  const { src, rotate, x, y, fan } = photo;
  return (
    <motion.div
      // fan layer: spreads on group hover, never dragged
      variants={{
        rest: { rotate, x, y },
        fan: { rotate: fan.rotate, x: fan.x, y: fan.y },
      }}
      transition={{ type: "spring", stiffness: 220, damping: 16 }}
      style={{ position: "absolute", left: 0, top: 0, zIndex: z }}
    >
      <motion.div
        // drag layer: independent transform, so moving a card doesn't cancel the fan
        drag
        dragMomentum={false}
        dragElastic={0.16}
        dragConstraints={{ left: -160, right: 220, top: -120, bottom: 160 }}
        onPointerDown={onLift}
        whileHover={reduce ? undefined : { scale: 1.03 }}
        whileDrag={{ scale: 1.05 }}
        style={{ cursor: "grab" }}
        className="w-[200px] touch-none rounded-md bg-white p-3 pb-14 shadow-[0_16px_30px_rgba(26,46,102,0.22)] active:cursor-grabbing sm:w-[232px]"
      >
        <div className="aspect-square w-full overflow-hidden rounded-[3px] bg-imgbg">
          <img
            src={src}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            onError={(e) => (e.currentTarget.style.display = "none")}
            className="pointer-events-none h-full w-full select-none object-cover"
          />
        </div>
      </motion.div>
    </motion.div>
  );
}

function Polaroids() {
  const reduce = useReducedMotion();
  const [zOrder, setZOrder] = useState(() => PHOTOS.map((_, i) => i + 1));
  const bringToFront = (i) =>
    setZOrder((prev) => {
      const max = Math.max(...prev);
      if (prev[i] === max) return prev;
      const next = [...prev];
      next[i] = max + 1;
      return next;
    });
  return (
    <motion.div
      initial="rest"
      animate="rest"
      whileHover={reduce ? undefined : "fan"}
      whileTap={reduce ? undefined : "fan"}
      className="relative mx-auto h-[420px] w-[340px] shrink-0 sm:w-[420px] lg:mx-0"
      aria-label="Photos of Ivy (hover to fan out, drag to rearrange)"
    >
      {PHOTOS.map((p, i) => (
        <Polaroid key={p.src} photo={p} z={zOrder[i]} reduce={reduce} onLift={() => bringToFront(i)} />
      ))}
    </motion.div>
  );
}

const SKILL_GROUPS = [
  ["Design", "glass-pencil", "pink", SKILLS.design],
  ["Research", "glass-magnifying-glass-2", "sky", SKILLS.research],
  ["Frontend", "glass-code", "mint", SKILLS.frontend],
];

/* Two columns from the top of the section: eyebrow, statement, copy and
   skills on the shared left edge; the photo stack sits beside the headline on
   the right (same text-left / visual-right composition as the hero). */
export default function About() {
  const [lead, ...rest] = BIO;
  return (
    <section id="about" className="relative mx-auto w-full max-w-[1200px] px-8">
      <div className="grid grid-cols-1 items-start gap-16 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div>
          <SectionLabel icon="glass-circle-person" hue="grape">About me</SectionLabel>
          <h2 className="mt-4 text-[2.25rem] font-normal leading-[1.1] sm:text-[3.5rem]">{lead}</h2>

          {rest.map((p) => (
            <p key={p.slice(0, 24)} className="mt-8 max-w-[65ch] text-[1.25rem] leading-[1.6] text-ink/80">
              {/* each sentence starts on its own line */}
              {p.match(/[^.]+\./g).map((sentence) => (
                <span key={sentence} className="block">
                  {sentence.trim()}
                </span>
              ))}
            </p>
          ))}

          {/* skills: 3 columns, each under a real heading */}
          <div className="mt-12 grid max-w-[65ch] grid-cols-1 gap-8 sm:grid-cols-3">
            {SKILL_GROUPS.map(([group, icon, hue, items]) => (
              <div key={group}>
                <h3 className="inline-flex items-center gap-2 text-[1.25rem] font-normal">
                  <RuneIcon id={icon} size={24} hue={hue} />
                  {group}
                </h3>
                <ul className="mt-4">
                  {items.map((t) => (
                    <li key={t} className="text-body leading-[1.8] text-ink">
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <Polaroids />
      </div>
    </section>
  );
}
