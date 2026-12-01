import { useEffect, useRef } from "react";
import { PlaySolid } from "iconoir-react";
import { Stage } from "../../stageshow/kit/stage";
import { Roll } from "../../stageshow/kit/motion/Roll";
import { clock } from "../../stageshow/kit/clock";

/* "One study session" as a scripted stageshow scene: the Focus screen's own
   sprites, fonts and coordinates (see FocusScreen.jsx, Figma 625:174), cropped
   to the board, machine and timer so the words read at column width. A cursor
   adds a task, starts the timer, the 25 minutes run as a time-lapse, and the
   break lands. Inline styles throughout: the kit's unlayered guards reset
   Tailwind utilities inside a stage. */

const A = "/lattelearn/";
const PIX = { imageRendering: "pixelated" };
const J25 = "'Jersey 25', sans-serif";
const CHALK = "#f5f0e6";
const AMBER = "#ffb848";
const INK = "#1c1b19";
const SESSION = 25 * 60;
const BREAK = 5 * 60;
const TASK = "LAB REPORT";

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

const initial = {
  typed: "",
  adding: false,
  added: false,
  running: false,
  left: SESSION,
  onBreak: false,
  status: "",
  brew: "idle", // idle | run | done
  veil: false,
};
const POSTER = {
  ...initial,
  typed: TASK,
  added: true,
  left: BREAK,
  onBreak: true,
  status: "25 min",
  brew: "done",
};

/* stage-space rest points: empty wall right of the board / beside the timer */
const REST = { wide: { x: 452, y: 128 }, compact: { x: 296, y: 500 } };

async function script(a) {
  const wide = a.layout === "wide";
  await a.wait(1100);

  // 2. add a task under its subject
  await a.move({ at: "add", x: 0.86, y: 0.55 });
  await a.wait(200);
  await a.click();
  await a.set({ adding: true });
  await a.wait(450);
  await a.type("typed", TASK, { interval: 75 });
  await a.wait(300);
  if (wide) await a.key("enter");
  await a.set({ adding: false, added: true });
  await a.wait(600);

  // 3. start the timer: the machine brews, 25 minutes as a time-lapse
  await a.move({ at: "play", x: 0.8, y: 0.8 });
  await a.wait(250);
  await a.click();
  await a.set({ running: true, brew: "run", status: "brewing" });
  await a.wait(900);
  a.move(REST[a.layout]);
  const T = 3800;
  const t0 = clock.now();
  for (;;) {
    await a.wait(40);
    const t = Math.min(1, (clock.now() - t0) / T);
    a.put({ left: Math.round(SESSION * (1 - t * t * (3 - 2 * t))) });
    if (t >= 1) break;
  }

  // 4. the cup is full: break, and the subject keeps its focus time
  await a.set({ running: false, brew: "done", left: 0 });
  await a.wait(500);
  await a.set({ onBreak: true, left: BREAK, status: "25 min" });
  await a.wait(2600);

  // close the café; the next loop opens it again (beat 1)
  await a.set({ veil: true });
  await a.wait(450);
  a.snap({ ...initial, veil: true });
  await a.wait(120);
  await a.set({ veil: false });
  await a.wait(450);
}

/* the brew clip is one pour, empty cup to full: play it once per session */
function Brew({ state, style }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const sync = () => {
      if (state === "run") {
        v.currentTime = 0;
        v.playbackRate = 1.7;
        v.play().catch(() => {});
      } else {
        v.pause();
        if (v.duration) v.currentTime = state === "done" ? v.duration - 0.05 : 0;
      }
    };
    sync();
    v.addEventListener("loadedmetadata", sync);
    return () => v.removeEventListener("loadedmetadata", sync);
  }, [state]);
  return (
    <video
      ref={ref}
      poster="/espresso-brew-poster.png"
      muted
      playsInline
      preload="auto"
      style={{ ...PIX, position: "absolute", width: 424.8, height: 424.8, objectFit: "cover", mixBlendMode: "multiply", filter: "brightness(1.02)", ...style }}
    >
      <source src="/espresso-brew.mp4" type="video/mp4" />
    </video>
  );
}

const Shadow = ({ x, y, w, h }) => (
  <div
    aria-hidden
    style={{ position: "absolute", left: x, top: y, width: w, height: h, borderRadius: "50%", background: "radial-gradient(50% 50% at 50% 50%, rgba(28,27,25,0.4), transparent 70%)" }}
  />
);

const Task = ({ children, caret }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 12, height: 22 }}>
    <span style={{ flex: "none", width: 14, height: 14, borderRadius: "50%", border: `2px solid rgba(245,240,230,0.8)`, boxSizing: "border-box" }} />
    <span data-typing={caret != null || undefined} style={{ fontSize: 18, lineHeight: 1.15, color: CHALK, whiteSpace: "pre" }}>
      {children}
      {caret && <span className="llw-caret">▍</span>}
    </span>
  </div>
);

const ROUND = { position: "relative", flex: "none", width: 40, height: 40, borderRadius: "50%", background: AMBER };
const GLYPH = { position: "absolute", left: 10, top: 10, width: 20, height: 20, transition: "opacity 150ms" };

function Scene({ s, layout }) {
  const compact = layout === "compact";
  // crop origin + scale; compact stacks the machine and timer under the board
  const k = compact ? 0.62 : 0.6;
  const ox = compact ? 53 : 30;
  const dx = compact ? -404 : 0;
  const dy = compact ? 50 : 0;
  const total = s.onBreak ? BREAK : SESSION;

  return (
    <div
      style={{ position: "absolute", left: -ox * k, top: -50 * k, width: 1440, height: 1100, transform: `scale(${k})`, transformOrigin: "top left", fontFamily: J25 }}
    >
      {[0, -72].map((t) => (
        <img key={t} src={A + "backdrop.png"} alt="" style={{ ...PIX, position: "absolute", left: -86, top: t + dy, width: 1526, height: 1024, maxWidth: "none", objectFit: "cover" }} />
      ))}
      {!compact && <Shadow x={100} y={872} w={430} h={16} />}
      <Shadow x={580 + dx} y={747 + dy} w={280} h={14} />
      <Brew state={s.brew} style={{ left: 508 + dx, top: 336 + dy }} />
      {!compact && (
        <img src={A + "pastry-case.png"} alt="" style={{ ...PIX, position: "absolute", left: 82, top: 372, width: 468.9, height: 468.9, maxWidth: "none" }} />
      )}
      <img src={A + "menu-lamp.png"} alt="" style={{ ...PIX, position: "absolute", left: 26, top: -72, width: 580, height: 580, maxWidth: "none" }} />

      {/* menu board: tasks under their subjects */}
      <div style={{ position: "absolute", left: 111, top: 118, width: 409, display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 11 }}>
        <div style={{ fontSize: 30, lineHeight: 1.15, color: CHALK, marginBottom: 2 }}>MY TASKS</div>
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, color: AMBER, lineHeight: 1.15 }}>
          <span style={{ fontSize: 22, textShadow: "0 0 14px rgba(255,184,72,0.8)" }}>MATH</span>
          <span style={{ fontSize: 16, opacity: s.status ? 1 : 0, transition: "opacity 400ms" }}>
            <Roll>{`· ${s.status || "brewing"}`}</Roll>
          </span>
        </div>
        <Task>PRACTICE MIDTERM</Task>
        <Task>FINISH REVIEW FOR EXAM</Task>
        <div style={{ fontSize: 22, lineHeight: 1.15, color: CHALK, marginTop: 6 }}>SCIENCE</div>
        {/* the new row opens its own height, carrying + ADD TASK down with it */}
        <div
          style={{
            display: "grid",
            gridTemplateRows: s.adding || s.added ? "1fr" : "0fr",
            marginBottom: -11, // the inner padding carries the column gap, so closed it takes no room
            opacity: s.adding || s.added ? 1 : 0,
            transition: "grid-template-rows 320ms cubic-bezier(0.45,0,0.1,1), opacity 240ms 80ms",
          }}
        >
          <div style={{ overflow: "hidden", minHeight: 0 }}>
            <div style={{ paddingBottom: 11 }}>
              <Task caret={s.adding}>{s.typed}</Task>
            </div>
          </div>
        </div>
        <div data-target="add" data-snap style={{ width: 130, fontSize: 16, lineHeight: 1.15, color: CHALK, opacity: 0.55 }}>
          + ADD TASK
        </div>
      </div>

      {/* timer panel */}
      <div style={{ position: "absolute", left: 553 + dx, top: 806 + dy, width: 338, height: 201, borderRadius: 16, background: "rgba(28,27,25,0.8)", color: CHALK, textAlign: "center" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 15, fontSize: 20, lineHeight: 1.15, opacity: 0.85 }}>
          <Roll variant="fade">{s.onBreak ? "BREAK" : "POMODORO"}</Roll>
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: 32.5, fontFamily: "'Jersey 10', sans-serif", fontSize: 84, lineHeight: 1, fontVariantNumeric: "tabular-nums" }}>
          {/* keyed on the mode: the break's 05:00 fades in, the time-lapse just ticks */}
          <span key={s.onBreak} className="llw-time">
            {/* fixed cells: Jersey 10 has no tabular figures, so a ticking 1 would jitter the line */}
            {[...fmt(s.left)].map((c, i) => (
              <span key={i} style={{ display: "inline-block", width: c === ":" ? 18 : 34 }}>{c}</span>
            ))}
          </span>
        </div>
        <div style={{ position: "absolute", left: 46, top: 118, width: 248, height: 12, overflow: "hidden", borderRadius: 3, background: "rgba(245,240,230,0.16)" }}>
          <div
            style={{ position: "absolute", left: 0, top: 0, height: 12, borderRadius: 3, background: AMBER, width: "100%", transformOrigin: "left", transform: `scaleX(${s.left / total})`, transition: s.running ? "transform 60ms linear" : s.onBreak ? "transform 700ms cubic-bezier(0.45,0,0.1,1)" : "none" }}
          />
          {[25, 50, 74, 99, 124, 149, 174, 198, 223].map((x) => (
            <span key={x} style={{ position: "absolute", top: 0, left: x, width: 2, height: 12, background: "rgba(28,27,25,0.55)" }} />
          ))}
        </div>
        <div style={{ position: "absolute", left: 85, top: 146, display: "flex", gap: 24 }}>
          <div style={ROUND}>
            <img src={A + "icon-restart.svg"} alt="" style={GLYPH} />
          </div>
          <div data-target="play" style={ROUND}>
            <img src={A + "icon-pause.svg"} alt="" style={{ ...GLYPH, opacity: s.running ? 1 : 0 }} />
            <PlaySolid width={20} height={20} color={INK} style={{ ...GLYPH, left: 11, opacity: s.running ? 0 : 1 }} />
          </div>
          <div style={ROUND}>
            <img src={A + "icon-skip.svg"} alt="" style={GLYPH} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SessionDemo() {
  return (
    <div className="llw mx-auto w-full max-w-[576px] overflow-hidden rounded-2xl border border-stroke">
      <style>{`
        @keyframes llw-blink { 0%, 49% { opacity: 0.8; } 50%, 100% { opacity: 0; } }
        @keyframes llw-in { from { opacity: 0; } }
        .llw-caret { opacity: 0; animation: llw-blink 1s steps(1) 340ms infinite; }
        .llw-time { display: inline-block; animation: llw-in 450ms ease; }
        .llw-veil { position: absolute; inset: 0; background: var(--color-imgbg); transition: opacity 420ms ease; pointer-events: none; }
      `}</style>
      <Stage
        width={576}
        height={584}
        compact={{ below: 480, width: 326, height: 635 }}
        fill
        initial={initial}
        poster={POSTER}
        script={script}
        cursor={{ at: REST }}
        keys={{ wide: "bottom-left", compact: "bottom-right" }}
      >
        {(s, _rect, layout) => (
          <>
            <Scene s={s} layout={layout} />
            <div className="llw-veil" style={{ opacity: s.veil ? 1 : 0 }} />
          </>
        )}
      </Stage>
    </div>
  );
}
