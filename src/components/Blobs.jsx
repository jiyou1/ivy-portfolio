import { useEffect, useRef } from "react";

/* Fixed background layer (never cuts off between sections), back to front:
   1. mesh clouds — each one a multi-color gradient so hues shift inside the
      cloud, hugging the corners so content sits on calm paper
   2. four-point stars in the stickers' colors, with an occasional shooting star
   3. film grain, strong enough to read as texture (ties to the stickers) */
const P = "var(--color-mesh-peach)";
const B = "var(--color-mesh-butter)";
const S = "var(--color-mesh-sky)";
const L = "var(--color-mesh-lavender-2)";
const K = "var(--color-mesh-pink)";

const CLOUDS = [
  [{ top: "-20%", left: "-10%" }, 48, 0.85, `radial-gradient(circle at 38% 40%, ${B} 0%, ${P} 38%, ${K} 62%, transparent 74%)`],
  [{ top: "-22%", right: "-12%" }, 46, 0.8, `radial-gradient(circle at 60% 42%, ${S} 0%, ${L} 46%, transparent 72%)`],
  [{ top: "30%", right: "-18%" }, 36, 0.6, `radial-gradient(circle at 50% 50%, ${K} 0%, ${P} 50%, transparent 72%)`],
  [{ bottom: "-24%", left: "-14%" }, 48, 0.75, `radial-gradient(circle at 42% 58%, ${L} 0%, ${K} 48%, transparent 74%)`],
  [{ bottom: "-26%", right: "-8%" }, 44, 0.7, `radial-gradient(circle at 58% 60%, ${P} 0%, ${B} 44%, transparent 72%)`],
];

// vibrant colors sampled from the textured sticker files
const STAR_COLORS = ["#ef7a5b", "#e79e4e", "#d05aa3", "#6a77d9", "#5c8ddc", "#9f60c1"];
const STAR_COUNT = 64;
const FIRST_SHOT_DELAY = 2.8; // seconds of visible animation
const SHOT_DURATION = 0.9;

/* Stars as particles with simple physics. Each one carries a velocity and
   mass (bigger stars are heavier). Forces per frame:
   - cruise: a gentle pull toward its own wandering velocity, whose heading
     turns slowly so free motion reads as arcs, never straight lines
   - cursor: a repelling force inside REPEL_RADIUS that grows sharply as the
     cursor gets close, so stars scatter away and carry momentum
   - scroll: the page drags the stars with it. Every pixel scrolled is a push
     on each star's velocity in the direction the content moves (scroll down,
     stars are carried up), so they pick up speed with the scroll, lighter
     ones more than heavy ones, then coast on their momentum and settle when
     it stops. Speed is capped so it stays a drift, and shapes never change.
   - drag: velocity bleeds off, so scattered stars glide, slow, and rejoin the
     drift
   Twinkles, wraps at the edges. Static under reduced motion; the loop pauses
   when the tab is hidden. */
const REPEL_RADIUS = 190;
const REPEL_FORCE = 5200;
const SCROLL_PUSH = 0.3; // px/s of star velocity gained per px scrolled (for a mid-weight star)
const MAX_CARRY = 520; // px/s cap on scroll-driven speed
function StarField() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext("2d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, raf = 0, last = 0;
    let untilNextShot = FIRST_SHOT_DELAY;
    let shootingStar = null;
    const mouse = { x: -9999, y: -9999 };
    let lastScroll = window.scrollY, scrolled = 0; // px scrolled since the last frame

    // deterministic pseudo-random so the field looks the same on every load
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

    const stars = Array.from({ length: STAR_COUNT }, (_, i) => {
      const x = rnd(), y = rnd(); // 0..1, scaled to the viewport
      const size = rnd();
      return {
        x, y,
        radius: (3 + size * 9) * 0.9,
        mass: 0.5 + size * 1.5,
        speed: 6 + rnd() * 14, // px per second
        heading: rnd() * Math.PI * 2,
        turn: (rnd() - 0.5) * 0.5, // radians per second: the arc
        spin: (rnd() - 0.5) * 0.6,
        rot: rnd() * Math.PI,
        phase: rnd() * Math.PI * 2,
        twinkle: 0.6 + rnd() * 1.2,
        color: STAR_COLORS[i % STAR_COLORS.length],
        vx: 0, vy: 0,
      };
    });

    const star = (x, y, r, rot) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.beginPath();
      ctx.moveTo(0, -r);
      ctx.bezierCurveTo(r * 0.07, -r * 0.38, r * 0.38, -r * 0.07, r, 0);
      ctx.bezierCurveTo(r * 0.38, r * 0.07, r * 0.07, r * 0.38, 0, r);
      ctx.bezierCurveTo(-r * 0.07, r * 0.38, -r * 0.38, r * 0.07, -r, 0);
      ctx.bezierCurveTo(-r * 0.38, -r * 0.07, -r * 0.07, -r * 0.38, 0, -r);
      ctx.fill();
      ctx.restore();
    };

    const startShootingStar = () => {
      const fromRight = rnd() < 0.5;
      const inset = 0.08 + rnd() * 0.12;
      const angle = 0.35 + rnd() * 0.22;
      return {
        age: 0,
        x: fromRight ? 1 - inset : inset,
        y: 0.12 + rnd() * 0.4,
        dx: Math.cos(angle) * (fromRight ? -1 : 1),
        dy: Math.sin(angle),
        reach: 0.35 + rnd() * 0.09,
        color: STAR_COLORS[Math.floor(rnd() * STAR_COLORS.length)],
      };
    };

    const drawShootingStar = ({ age, x, y, dx, dy, reach, color }) => {
      const progress = age / SHOT_DURATION;
      const distance = Math.min(w * reach, h * 0.62, 420);
      const travel = distance * progress;
      const trail = Math.min(travel, distance * 0.5, 105);
      const headX = x * w + dx * travel;
      const headY = y * h + dy * travel;
      const tailX = headX - dx * trail;
      const tailY = headY - dy * trail;
      const glow = ctx.createLinearGradient(tailX, tailY, headX, headY);
      glow.addColorStop(0, "transparent");
      glow.addColorStop(1, color);

      ctx.globalAlpha = 0.9 * Math.min(progress / 0.16, (1 - progress) / 0.4, 1);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.moveTo(tailX, tailY);
      ctx.lineTo(headX - dy * 1.1, headY + dx * 1.1);
      ctx.lineTo(headX + dy * 1.1, headY - dx * 1.1);
      ctx.fill();

      ctx.fillStyle = color;
      star(headX, headY, 3.2, Math.atan2(dy, dx));
    };

    const draw = (t) => {
      ctx.clearRect(0, 0, w, h);
      for (const s of stars) {
        ctx.globalAlpha = 0.45 + 0.4 * (0.5 + 0.5 * Math.sin(t * s.twinkle + s.phase));
        ctx.fillStyle = s.color;
        star(s.x * w, s.y * h, s.radius, s.rot);
      }
      if (shootingStar) drawShootingStar(shootingStar);
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion.matches) draw(0);
    };

    const tick = (now) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const push = scrolled * SCROLL_PUSH; // impulse from this frame's scrolling
      scrolled = 0;
      for (const s of stars) {
        s.heading += s.turn * dt;
        s.rot += s.spin * dt;
        let x = s.x * w, y = s.y * h;

        // cruise: ease toward the star's own wandering velocity
        s.vx += (Math.cos(s.heading) * s.speed - s.vx) * 1.6 * dt;
        s.vy += (Math.sin(s.heading) * s.speed - s.vy) * 1.6 * dt;

        // cursor: repel, stronger the closer it is; lighter stars fly further
        const dx = x - mouse.x, dy = y - mouse.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < REPEL_RADIUS * REPEL_RADIUS && d2 > 1) {
          const d = Math.sqrt(d2);
          const k = 1 - d / REPEL_RADIUS;
          const f = (k * k * REPEL_FORCE) / s.mass;
          s.vx += (dx / d) * f * dt;
          s.vy += (dy / d) * f * dt;
          s.rot += k * 6 * dt; // a shove also spins it
        }

        // scroll: an impulse on velocity, so the star keeps its momentum
        if (push) s.vy = Math.max(-MAX_CARRY, Math.min(MAX_CARRY, s.vy - push / s.mass));

        x += s.vx * dt;
        y += s.vy * dt;
        // wrap with a margin so stars never pop
        if (x < -20) x = w + 20; else if (x > w + 20) x = -20;
        if (y < -20) y = h + 20; else if (y > h + 20) y = -20;
        s.x = x / w;
        s.y = y / h;
      }

      untilNextShot -= dt;
      if (untilNextShot <= 0) {
        shootingStar = startShootingStar();
        untilNextShot = 7 + rnd() * 5;
      }
      if (shootingStar) {
        shootingStar.age += dt;
        if (shootingStar.age >= SHOT_DURATION) shootingStar = null;
      }
      draw(now / 1000);
      raf = requestAnimationFrame(tick);
    };

    const onMove = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const onScroll = () => {
      scrolled += window.scrollY - lastScroll;
      lastScroll = window.scrollY;
    };
    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reducedMotion.matches) {
        lastScroll = window.scrollY;
        scrolled = 0;
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const onMotionChange = () => {
      if (reducedMotion.matches) {
        shootingStar = null;
        untilNextShot = FIRST_SHOT_DELAY;
        draw(0);
      }
      onVis();
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", onScroll, { passive: true });
    reducedMotion.addEventListener("change", onMotionChange);
    onVis();
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", onScroll);
      reducedMotion.removeEventListener("change", onMotionChange);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}

export default function Blobs() {
  return (
    <>
      {CLOUDS.map(([pos, vw, opacity, background], i) => (
        <div
          key={i}
          className="blob"
          style={{ width: `${vw}vw`, height: `${vw}vw`, ...pos, background, opacity, filter: "blur(90px)" }}
        />
      ))}
      <StarField />
      <div className="grain" />
    </>
  );
}
