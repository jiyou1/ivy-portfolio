import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import RuneIcon from "./RuneIcon";
import { LINKS, SHOW_PLAYGROUND_ON_HOME } from "../data/site";

const ITEMS = [
  ["Home", "#home", "home"],
  ["About me", "#about", "about"],
  ["Projects", "#projects", "projects"],
  ["Playground", "#playground", "playground"],
  ["Get in touch", "#contact", "contact"],
].filter(([, , id]) => SHOW_PLAYGROUND_ON_HOME || id !== "playground");

export default function Nav() {
  const [active, setActive] = useState("home");
  const [hovered, setHovered] = useState(null);
  const [open, setOpen] = useState(false);
  const [turns, setTurns] = useState(0);
  const reduce = useReducedMotion();

  useEffect(() => {
    const sections = ITEMS.map(([, , id]) => document.getElementById(id)).filter(Boolean);
    if (!sections.length) return;
    // Scrollspy via IntersectionObserver (no per-frame scroll work). A section
    // is active while it spans the band just under the fixed nav; sections are
    // contiguous, so at most two ever intersect it - take the later one.
    const inBand = new Set();
    const band = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) inBand.add(e.target.id);
          else inBand.delete(e.target.id);
        }
        const current = sections.filter((s) => inBand.has(s.id)).pop();
        if (current) setActive(current.id);
      },
      { rootMargin: "-120px 0px -75% 0px" }
    );
    sections.forEach((s) => band.observe(s));
    // The last section can be too short to reach the band at max scroll;
    // treat "almost fully in view" as active (the old bottom-of-page snap).
    const last = sections[sections.length - 1];
    const bottom = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setActive(last.id);
      },
      { threshold: 0.98 }
    );
    bottom.observe(last);
    return () => {
      band.disconnect();
      bottom.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const CAPS = "text-label font-semibold uppercase tracking-[-0.02em] ";

  return (
    <nav className="fixed inset-x-0 top-4 z-50 px-4">
      {/* the bar drops in once on load with a little overshoot */}
      <motion.div
        initial={reduce ? false : { y: -32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: "spring", duration: 0.7, bounce: 0.35 }}
        className="mx-auto flex h-20 max-w-[1200px] items-center justify-between gap-3 rounded-full border border-black/[0.08] bg-white/70 pl-5 pr-4 shadow-[0_8px_30px_rgba(1,1,16,0.08)] backdrop-blur-xl"
      >
        {/* logo mark, back to top. Hovering (or clicking) spins the star one
            full turn each time: it always keeps going forward, with a spring
            that settles. The depth shadow sits on a wrapper that doesn't
            rotate, so the light stays put while the star turns. */}
        <a
          href="#home"
          aria-label="Jiyou Ivy Lee, back to top"
          onMouseEnter={() => setTurns((t) => t + 1)}
          onClick={() => setTurns((t) => t + 1)}
          className="press inline-flex h-12 w-12 items-center justify-center rounded-full"
        >
          <span className="logo-depth inline-flex">
            <motion.img
              src="/apple-touch-icon.png"
              alt=""
              aria-hidden="true"
              width={32}
              height={32}
              className="h-8 w-8"
              animate={{ rotate: reduce ? 0 : turns * 360 }}
              transition={{ type: "spring", duration: 0.9, bounce: 0.25 }}
            />
          </span>
        </a>

        {/* The pill previews the hovered link, then returns to the active section. */}
        <div className="hidden items-center gap-1 lg:flex" onMouseLeave={() => setHovered(null)}>
          {ITEMS.map(([label, href, id]) => {
            const isActive = active === id;
            const isHighlighted = (hovered ?? active) === id;
            return (
              <a
                key={id}
                href={href}
                onMouseEnter={() => setHovered(id)}
                aria-current={isActive ? "page" : undefined}
                className={
                  "press relative inline-flex min-h-[44px] items-center whitespace-nowrap rounded-full px-5 py-2 " +
                  CAPS +
                  (isHighlighted ? "text-ink" : "text-grayt hover:text-ink")
                }
              >
                {isHighlighted && (
                  <motion.span
                    layoutId="navpill"
                    className="absolute inset-0"
                    transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.55, bounce: 0.35 }}
                  >
                    <motion.span
                      key={id}
                      className="block h-full w-full rounded-full border border-black/[0.08] bg-white shadow-[0_2px_8px_rgba(1,1,16,0.06)]"
                      initial={reduce ? false : { scaleX: 1.12 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
                    />
                  </motion.span>
                )}
                <span className="relative">{label}</span>
              </a>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={LINKS.resume}
            target="_blank"
            rel="noreferrer"
            className={
              "press hidden items-center gap-[10px] rounded-full bg-[#FFD84D] py-2 pl-2 pr-5 text-ink hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(154,91,0,0.3)] lg:inline-flex " +
              CAPS
            }
          >
            <RuneIcon id="glass-file-download" size={28} hue="tangerine" />
            Resume
          </a>
          {/* mobile menu */}
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="press inline-flex h-12 w-12 items-center justify-center rounded-full border border-rule bg-white text-ink hover:border-ink lg:hidden"
          >
            <RuneIcon id="layouts-menu" size={20} />
          </button>
        </div>
      </motion.div>

      {/* sheet menu (mobile): scales out of the menu button's corner, ease-out,
          200ms in / 150ms out */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: -8, transition: { duration: 0.15, ease: [0.23, 1, 0.32, 1] } }}
            transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
            style={{ transformOrigin: "top right" }}
            className="mt-2 rounded-[24px] border border-rule bg-white/90 p-4 shadow-[0_18px_50px_rgba(1,1,16,0.14)] backdrop-blur-xl lg:hidden"
          >
            {ITEMS.map(([label, href, id]) => (
              <a
                key={id}
                href={href}
                onClick={() => setOpen(false)}
                aria-current={active === id ? "page" : undefined}
                className={"press flex min-h-[48px] items-center rounded-lg px-4 text-ink hover:bg-black/[0.04] " + CAPS}
              >
                {label}
              </a>
            ))}
            <a
              href={LINKS.resume}
              target="_blank"
              rel="noreferrer"
              onClick={() => setOpen(false)}
              className={"press mt-2 flex items-center justify-center gap-[10px] rounded-lg bg-[#FFD84D] py-2 pl-2 pr-5 text-ink " + CAPS}
            >
              <RuneIcon id="glass-file-download" size={28} hue="tangerine" />
              Resume
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
