import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import SectionLabel from "./SectionLabel";
import { SKILL_ROWS } from "../data/skills";
import { BIO } from "../data/site";

/* Polaroid stack that fans out on hover AND lets you grab and drag each card.
   Two nested layers keep the two gestures from fighting over the same transform:
   the OUTER layer owns the hover-fan (x/y from the `fan` variant), the INNER
   layer owns `drag`. Grabbing a card lifts it to the front. */
const PHOTOS = [
  { src: "/polaroid3.jpg", rotate: -7, x: "7%", y: "8%", fan: { rotate: -10, x: "1%", y: "3%" } },
  { src: "/polaroid2.jpg", rotate: 7, x: "119%", y: "3%", fan: { rotate: 10, x: "124%", y: "0%" } },
  { src: "/polaroid1.jpg", rotate: -3, x: "62%", y: "95%", fan: { rotate: 0, x: "62%", y: "101%" } },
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
      className="w-[43%]"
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
        className="w-full touch-none rounded-md bg-white p-2 pb-[17%] shadow-[0_16px_30px_rgba(26,46,102,0.22)] active:cursor-grabbing sm:p-3 sm:pb-[17%]"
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
      className="relative mx-auto aspect-square w-full max-w-[420px] shrink-0 lg:mx-0"
      aria-label="Photos of Ivy (hover to fan out, drag to rearrange)"
    >
      {PHOTOS.map((p, i) => (
        <Polaroid key={p.src} photo={p} z={zOrder[i]} reduce={reduce} onLift={() => bringToFront(i)} />
      ))}
    </motion.div>
  );
}

const SKILL_CHIP_COLORS = {
  Design: "border-[#ebc6db] bg-[#fcecf4] text-[#822057] hover:border-[#cb78a5] hover:bg-[#f9deec]",
  Research: "border-[#c4dcf5] bg-[#eaf4ff] text-[#214f86] hover:border-[#7eacdc] hover:bg-[#dcebfd]",
  Frontend: "border-[#bedfce] bg-[#e9f7ef] text-[#215b43] hover:border-[#79ad93] hover:bg-[#d9f0e3]",
};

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
          <h2 className="mt-4 text-section-title font-normal leading-[1.15]">{lead}</h2>

          <div className="mt-4 max-w-[65ch] space-y-4 text-body leading-[1.6] text-ink/80">
            {rest.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>

          <dl className="mt-12 grid gap-4">
            {SKILL_ROWS.map(([group, items]) => (
              <div key={group} className="grid items-start gap-2 sm:grid-cols-[5.5rem_minmax(0,1fr)]">
                <dt className="text-meta font-semibold uppercase tracking-[-0.02em] text-grayt sm:pt-3.5">{group}</dt>
                <dd>
                  <ul className="flex flex-wrap gap-2">
                    {items.map(([label, Icon]) => (
                      <li key={label} className="max-w-full">
                        <a
                          href="#projects"
                          className={`press inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 py-2 text-caption ${SKILL_CHIP_COLORS[group]}`}
                        >
                          <Icon aria-hidden="true" width={16} height={16} className="shrink-0" />
                          {label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <Polaroids />
      </div>
    </section>
  );
}
