import { Fragment, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import RuneIcon from "./RuneIcon";
import Magnetic from "./Magnetic";

/* One tight sticker cluster right of the name: overlapping, largest in back
   (render order back -> front). Each floats slowly on its own timing; the
   cluster tilts a little toward the cursor (max 6deg). Decorative: empty alt,
   aria-hidden, static under reduced motion. Positions are within the 480x480
   cluster box. */
const STICKERS = [
  { src: "/stickers/flower-puffy.webp", size: 240, left: 116, top: 96, rotate: -7, float: 9, delay: 0 },
  { src: "/stickers/clover-rainbow.webp", size: 184, left: 36, top: 250, rotate: 9, float: 7, delay: 0.8 },
  { src: "/stickers/sparkle-magenta.webp", size: 136, left: 264, top: 276, rotate: -12, float: 8, delay: 0.4 },
  { src: "/stickers/star-diamond-blue.webp", size: 104, left: 316, top: 52, rotate: 14, float: 6, delay: 1.2 },
];

/* the line under the name: a fixed lead-in, then these phrases cycling in
   this order and looping */
const PHRASES = [
  "beautiful experiences",
  "research-backed flows",
  "products real people use",
  "designs that ship as real code",
  "experiences worth remembering",
  "interactions that feel alive",
];

function CyclingLine({ reduce }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (reduce) return;
    const t = setInterval(() => setI((n) => (n + 1) % PHRASES.length), 2600);
    return () => clearInterval(t);
  }, [reduce]);
  return (
    <p
      aria-label={`Hi, I'm a product designer who builds ${PHRASES[0]}`}
      className="settle text-[clamp(1.5rem,2.5vw,2.25rem)] leading-[1.2]"
      style={{ animationDelay: "260ms" }}
    >
      <span aria-hidden="true" className="block text-ink/60">
        Hi, I&apos;m a <span className="wipe-blue">product designer</span> who builds
      </span>
      {/* fixed-height line so swapping phrases never shifts the layout */}
      <span aria-hidden="true" className="relative block h-[1.2em] overflow-hidden text-ink/60">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={PHRASES[i]}
            className="absolute left-0 top-0 whitespace-nowrap"
            initial={reduce ? false : { y: "60%", opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={reduce ? undefined : { y: "-60%", opacity: 0 }}
            transition={{ duration: 0.35, ease: [0.23, 1, 0.32, 1] }}
          >
            {PHRASES[i]}
          </motion.span>
        </AnimatePresence>
      </span>
    </p>
  );
}

/* A strip of tape stuck over the text beneath it. It comes off like real
   tape, from its left end:
   - resistance: the adhesive fights back, so the peel trails the pull and
     the first stretch of drag moves it least
   - stick-slip: the glue holds while tension builds (the lifted flap
     stretches and rises), then lets go in a small jump, over and over
   - a spring carries every jump, so it gives and settles instead of sliding
   Let go early and it snaps back down; pull past ~55% and the last of the
   glue gives, and the strip swings off and drops.
   Keyboard: Enter/Space peels it. */
const TAPE_FRONT =
  "repeating-linear-gradient(90deg, rgba(255,255,255,0.2) 0 2px, rgba(255,255,255,0) 2px 6px), color-mix(in oklab, var(--color-mesh-butter) 86%, var(--color-pop-amber))";
const TAPE_BACK =
  "linear-gradient(90deg, rgba(1,1,16,0.2) 0%, rgba(1,1,16,0.04) 28%, rgba(255,255,255,0.25) 100%), color-mix(in oklab, var(--color-mesh-butter) 62%, white)";

function Tape({ children, reduce }) {
  const [gone, setGone] = useState(false);
  const target = useMotionValue(0); // where the glue has let go to
  const peel = useSpring(target, { stiffness: 520, damping: 24, mass: 0.7 });
  const tension = useSpring(0, { stiffness: 700, damping: 18 }); // pull the glue is still holding
  const grab = useRef(null);
  const SLIP = 0.07; // tension the adhesive holds before it lets go

  const pct = (v) => Math.max(0, Math.min(1, v)) * 100;
  const stuckClip = useTransform(peel, (v) => `inset(-40% 0 -40% ${pct(v)}%)`);
  const flapWidth = useTransform(peel, (v) => `${pct(v)}%`);
  const flapLeft = useTransform(peel, (v) => `${pct(v)}%`);
  // the flap rises as it comes away, and lifts further while it is under tension
  const flapLift = useTransform([peel, tension], ([v, t]) => 7 * Math.max(0, v) + 90 * t);
  const flapStretch = useTransform(tension, (t) => 1 + 2.2 * Math.max(0, t));
  const flapShadow = useTransform(peel, (v) => `${4 + 6 * v}px ${4 + 8 * v}px ${10 + 14 * v}px rgba(1,1,16,${0.12 + 0.12 * Math.max(0, v)})`);

  const finish = () => {
    tension.set(0);
    target.set(1);
    setTimeout(() => setGone(true), reduce ? 0 : 240);
  };

  const onDown = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    grab.current = { x: e.clientX, y: e.clientY, w: e.currentTarget.offsetWidth };
  };
  const onMove = (e) => {
    if (!grab.current) return;
    const d = Math.hypot(e.clientX - grab.current.x, e.clientY - grab.current.y);
    // resistance: early drag moves the peel least
    const pull = Math.pow(Math.min(1, d / (grab.current.w * 1.15)), 1.35);
    const held = pull - target.get();
    if (reduce || held > SLIP || held < 0) {
      target.set(pull); // the glue lets go: jump to the pull
      tension.set(0);
    } else {
      tension.set(held); // still stuck: the flap stretches instead
    }
  };
  const onUp = () => {
    if (!grab.current) return;
    grab.current = null;
    const reached = target.get() + tension.get();
    tension.set(0);
    if (reached > 0.55) finish();
    else target.set(0); // presses itself back down
  };

  return (
    <AnimatePresence>
      {!gone && (
        <motion.button
          type="button"
          aria-label={`${children}. Drag or press to peel off the tape`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              finish();
            }
          }}
          exit={reduce ? { opacity: 0 } : { opacity: [1, 1, 0], x: 18, y: 150, rotate: 46, transition: { duration: 0.55, ease: [0.5, 0, 0.9, 0.6] } }}
          style={{ rotate: -3 }}
          className="absolute -left-3 -top-1 z-10 block cursor-grab touch-none select-none active:cursor-grabbing"
        >
          {/* the part still stuck down */}
          <motion.span
            style={{ clipPath: stuckClip, background: TAPE_FRONT }}
            className="block whitespace-nowrap px-5 py-2 font-display text-body font-medium leading-none text-ink/90 shadow-[0_4px_10px_rgba(1,1,16,0.12)]"
          >
            {children}
          </motion.span>
          {/* the part already lifted, folded back over the rest */}
          <motion.span
            aria-hidden="true"
            style={{
              left: flapLeft,
              width: flapWidth,
              rotate: flapLift,
              scaleX: flapStretch,
              transformOrigin: "left center",
              background: TAPE_BACK,
              boxShadow: flapShadow,
            }}
            className="absolute inset-y-0 block"
          />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* facts strip: values are existing site/resume copy, labels are structural */
const FACTS = [
  ["glass-sparkle-3-2", "lemon", "Currently", "Available now · | Full-time Product Designer"],
  ["glass-bookmark", "sky", "Education", "B.S. Informatics (HCI), UC Irvine"],
  ["glass-map-pin-2", "pink", "Based in", "Irvine, CA", "Open for relocation"],
];

/* soft color glow behind the stickers (no hard edges) */
const POOL = [
  ["var(--color-mesh-peach)", { left: "-6%", top: "2%" }, 320],
  ["var(--color-mesh-pink)", { right: "-8%", bottom: "-4%" }, 340],
  ["var(--color-mesh-sky)", { right: "-2%", top: "-8%" }, 280],
  ["var(--color-mesh-butter)", { left: "14%", bottom: "-8%" }, 260],
];

function Stickers({ reduce }) {
  return (
    <>
      {STICKERS.map((s) => (
        /* outer: position + the slow float along an arc (x and y together,
           never a straight line); inner: grows on hover with a soft spring */
        <motion.div
          key={s.src}
          className="absolute"
          style={{ left: s.left, top: s.top, rotate: s.rotate }}
          animate={reduce ? {} : { x: [0, 10, 0, -10, 0], y: [0, -8, -14, -8, 0] }}
          transition={{ duration: s.float, repeat: Infinity, ease: "easeInOut", delay: s.delay }}
        >
          <motion.img
            src={s.src}
            alt=""
            aria-hidden="true"
            width={s.size}
            height={s.size}
            loading="lazy"
            draggable={false}
            onError={(e) => (e.currentTarget.style.display = "none")}
            className="pointer-events-auto block select-none drop-shadow-[0_18px_28px_rgba(1,1,16,0.16)]"
            style={{ width: s.size }}
            whileHover={reduce ? undefined : { scale: 1.14 }}
            transition={{ type: "spring", duration: 0.5, bounce: 0.3 }}
          />
        </motion.div>
      ))}
    </>
  );
}

export default function Hero() {
  const reduce = useReducedMotion();
  // cluster tilts toward the cursor, max 6deg; springs keep it soft
  const tx = useMotionValue(0);
  const ty = useMotionValue(0);
  const rx = useSpring(tx, { stiffness: 120, damping: 18 });
  const ry = useSpring(ty, { stiffness: 120, damping: 18 });

  const onMove = (e) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
    const dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
    ty.set(dx * 6);
    tx.set(dy * -6);
  };
  const onLeave = () => {
    tx.set(0);
    ty.set(0);
  };

  return (
    <header
      id="home"
      className="relative flex min-h-svh flex-col pt-28"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
    >
      <div className="relative mx-auto flex w-full max-w-[1200px] flex-1 flex-col justify-center px-8 py-12">
        {/* cluster, right of the name: soft color glow -> stickers (no panel) */}
        <div className="pointer-events-none absolute right-8 top-1/2 hidden h-[480px] w-[480px] -translate-y-1/2 lg:block" aria-hidden="true">
          {POOL.map(([color, pos, size], i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{ ...pos, width: size, height: size, background: color, filter: "blur(72px)", opacity: 0.9 }}
            />
          ))}
          <motion.div className="absolute inset-0" style={{ rotateX: rx, rotateY: ry, transformPerspective: 900 }}>
            <Stickers reduce={reduce} />
          </motion.div>
        </div>

        <div className="flex flex-col gap-8 lg:max-w-[56%]">
          {/* mobile / tablet: two smaller stickers above the name */}
          <div aria-hidden="true" className="flex gap-4 lg:hidden">
            {[
              { src: "/stickers/flower-puffy.webp", size: 72, rotate: -7 },
              { src: "/stickers/sparkle-magenta.webp", size: 56, rotate: 10 },
            ].map((s) => (
              <img
                key={s.src}
                src={s.src}
                alt=""
                width={s.size}
                height={s.size}
                draggable={false}
                onError={(e) => (e.currentTarget.style.display = "none")}
                className="pointer-events-none select-none"
                style={{ width: s.size, rotate: `${s.rotate}deg` }}
              />
            ))}
          </div>

          <h1 aria-label="Jiyou Ivy Lee" className="text-[clamp(3.5rem,10vw,8.5rem)] leading-[0.95] tracking-[-0.04em]">
            <span aria-hidden="true" className="reveal-mask">
              <span className="reveal-line">Jiyou</span>
            </span>
            <span aria-hidden="true" className="reveal-mask">
              <span className="reveal-line" style={{ animationDelay: "90ms" }}>
                Ivy Lee
              </span>
            </span>
          </h1>
          <CyclingLine reduce={reduce} />
          <div className="settle flex flex-wrap items-center gap-4" style={{ animationDelay: "340ms" }}>
            {/* magnetic: drifts 0.3x toward the cursor, springs back on leave */}
            <Magnetic strength={0.3}>
              <a
                href="#contact"
                className="press inline-flex items-center gap-[10px] rounded-full bg-white py-2 pl-2 pr-5 text-body font-semibold text-ink shadow-[0_2px_10px_rgba(1,1,16,0.08)] hover:shadow-[0_12px_28px_rgba(1,1,16,0.14)]"
              >
                <RuneIcon id="glass-send" size={28} hue="sky" />
                Get in touch
              </a>
            </Magnetic>
            <a
              href="#projects"
              className="press view-work inline-flex items-center gap-[10px] rounded-full bg-ink py-2 pl-2 pr-5 text-body font-semibold text-white"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15">
                <RuneIcon id="arrows-arrow-down" size={16} />
              </span>
              View my Work
            </a>
          </div>
        </div>
      </div>

      {/* facts strip pinned to the bottom of the first screen */}
      <div className="relative mx-auto w-full max-w-[1200px] px-8 pb-10">
        <dl className="grid grid-cols-1 gap-6 border-t border-rule pt-8 sm:grid-cols-3 sm:gap-8">
          {FACTS.map(([icon, hue, label, value, note], i) => (
            <div key={label} className="settle flex items-start gap-4" style={{ animationDelay: `${420 + i * 60}ms` }}>
              <RuneIcon id={icon} size={36} hue={hue} />
              <div>
                <dt className="text-body font-semibold uppercase tracking-[-0.02em] text-grayt">{label}</dt>
                <dd className="relative mt-1 text-[1.25rem] leading-[1.4] text-ink">
                  {/* phrases stay whole, so a wrap can only start at a phrase */}
                  {value.split(" | ").map((chunk, k) => (
                    <Fragment key={k}>
                      {k > 0 && " "}
                      <span className="whitespace-nowrap">{chunk}</span>
                    </Fragment>
                  ))}
                  {/* tape stuck over the value; peel it to read what's under */}
                  {note && <Tape reduce={reduce}>{note}</Tape>}
                </dd>
              </div>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}
