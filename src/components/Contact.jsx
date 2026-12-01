import RuneIcon from "./RuneIcon";
import { LINKS } from "../data/site";

const BTN =
  "press inline-flex items-center gap-[10px] rounded-full py-2 pl-2 pr-5 text-body font-semibold hover:-translate-y-1 ";
// on the ink panel the primary inverts to paper; secondaries are outlined
const PRIMARY = "bg-white text-ink hover:shadow-[0_12px_28px_rgba(0,0,0,0.35)]";
// inset ring, not a border: the outline must not add to the pill's height
const SECONDARY = "text-white ring-1 ring-inset ring-white/25 hover:bg-white/10 hover:ring-white/60";

/* LinkedIn mark drawn in the same glass language as the Rune glass set
   (which has no brand icons), in the sky family: gradient tile, top
   highlight, deep glyph. */
function GlassLinkedin({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ filter: "drop-shadow(0 2px 3px rgba(1,1,16,0.22))" }}>
      <defs>
        <linearGradient id="gl-in" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9BDDFF" />
          <stop offset="1" stopColor="#5FB4FF" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="20" height="20" rx="5.5" fill="url(#gl-in)" />
      <rect x="2.5" y="2.5" width="19" height="19" rx="5" fill="none" stroke="#fff" strokeOpacity="0.8" />
      <circle cx="7.6" cy="7.9" r="1.45" fill="#083A7D" />
      <rect x="6.3" y="10.4" width="2.6" height="7.4" rx="0.6" fill="#083A7D" />
      <path d="M11.2 10.4h2.5v1.1c.5-.8 1.4-1.3 2.5-1.3 2 0 2.9 1.3 2.9 3.4v4.2h-2.6v-3.8c0-1-.4-1.6-1.3-1.6-.9 0-1.4.6-1.4 1.6v3.8h-2.6v-7.4Z" fill="#083A7D" />
    </svg>
  );
}

export default function Contact() {
  const buttons = [
    { label: "Email", href: LINKS.email, primary: true, icon: "glass-email" },
    { label: "LinkedIn", href: LINKS.linkedin, primary: false, icon: null },
    { label: "Resume", href: LINKS.resume, primary: false, icon: "glass-file-download" },
  ];
  return (
    <section id="contact" className="relative mx-auto w-full max-w-[1200px] px-8">
      <div className="relative overflow-hidden rounded-[32px] bg-ink px-8 py-16 text-white sm:px-16 sm:py-24">
        {/* subtle purple mesh: a few soft violet clouds melting into the ink */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {[
            ["var(--color-pop-violet)", { right: "-10%", top: "-45%" }, 520, 0.42],
            ["var(--color-pop-periwinkle)", { left: "-12%", bottom: "-55%" }, 560, 0.32],
            ["var(--color-pop-magenta)", { right: "18%", bottom: "-60%" }, 420, 0.22],
          ].map(([color, pos, size, opacity], i) => (
            <div
              key={i}
              className="absolute rounded-full"
              style={{ ...pos, width: size, height: size, background: color, opacity, filter: "blur(90px)" }}
            />
          ))}
        </div>
        <div className="relative">
        <p className="inline-flex items-center gap-2 text-label font-semibold uppercase tracking-[-0.02em] text-white/60">
          <RuneIcon id="glass-send" size={24} hue="sky" on="dark" />
          Get in touch
        </p>
        <h2 className="mt-4 max-w-3xl text-[2.25rem] font-normal leading-[1.1] sm:text-[3.5rem]">
          <span className="sm:whitespace-nowrap">Open to product design</span>{" "}
          <span className="sm:whitespace-nowrap">and design engineering roles.</span>
        </h2>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          {buttons.map(({ label, href, primary, icon }) => (
            <a
              key={label}
              href={href}
              target={href.startsWith("/") || href.startsWith("mailto") ? undefined : "_blank"}
              rel="noreferrer"
              className={BTN + (primary ? PRIMARY : SECONDARY)}
            >
              {icon ? (
                <RuneIcon id={icon} size={28} hue={primary ? "pink" : "lemon"} on={primary ? "light" : "dark"} />
              ) : (
                <GlassLinkedin size={28} />
              )}
              {label}
            </a>
          ))}
        </div>
        </div>
      </div>
      <p className="mt-10 text-[1.25rem] text-grayt">designed and built by ivy jiyou lee ☆</p>
    </section>
  );
}
