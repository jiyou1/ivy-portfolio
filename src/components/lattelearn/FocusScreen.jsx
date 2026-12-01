import { useEffect, useRef, useState } from "react";

/* LatteLearn Focus screen — built 1:1 from Figma frame 625:174 (1440x1024).
   Sprites are the frame's own exports in /public/lattelearn/; the espresso
   machine sprite is replaced by the brew video (spec #3). Behaviors override
   the static frame: live countdown, draining brew bar, pausable video, CSS
   marquee. Desktop-only fixed canvas for now. */

const A = "/lattelearn/";
const SESSION = 25 * 60; // 25:00

/* pixel sprites must scale crisp, never smoothed */
const PIX = { imageRendering: "pixelated" };

const fmt = (s) =>
  `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;

/* soft contact shadow under a sprite (Figma blurred-ellipse PNGs, redone in CSS) */
function Shadow({ x, y, w, h }) {
  return (
    <div
      aria-hidden
      className="absolute rounded-full"
      style={{
        left: x,
        top: y,
        width: w,
        height: h,
        background: "radial-gradient(50% 50% at 50% 50%, rgba(28,27,25,0.4), transparent 70%)",
      }}
    />
  );
}

const REDUCE =
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* chalk typewriter: reveals text char-by-char once `start`, then reports done.
   The invisible full text holds the line's box, so the board never reflows. */
function Chalk({ text, start, onDone, speed = 45 }) {
  const [n, setN] = useState(REDUCE ? text.length : 0);

  useEffect(() => {
    if (!start) return;
    if (n >= text.length) {
      onDone?.();
      return;
    }
    const id = setTimeout(() => setN(n + 1), speed);
    return () => clearTimeout(id);
  }, [start, n, text.length, speed, onDone]);

  return (
    <span className="relative">
      <span className="invisible">{text}</span>
      <span className="absolute inset-0 whitespace-nowrap">
        {text.slice(0, n)}
        {start && n < text.length && <span className="opacity-80">▍</span>}
      </span>
    </span>
  );
}

function TaskRow({ children, start, onDone }) {
  return (
    <div className="flex items-center gap-[12px]">
      {/* bullet pops in as its line starts writing */}
      <span
        className="size-[14px] rounded-full border-[2px] border-[#f5f0e6]/80 transition-all duration-300"
        style={REDUCE ? undefined : { opacity: start ? 1 : 0, transform: start ? "scale(1)" : "scale(0.4)" }}
      />
      <p className="font-['Jersey_25'] text-[16px] text-[#f5f0e6]">
        <Chalk text={children} start={start} onDone={onDone} />
      </p>
    </div>
  );
}

/* Scales the fixed 1440x1024 screen to fill any container width (case-study
   hero + shipped centerpiece embeds). Fully interactive — the pomodoro runs. */
export function FocusEmbed({ className = "", bare = false }) {
  const boxRef = useRef(null);
  const [scale, setScale] = useState(0);
  // below md the mock's controls scale down to <10px tap targets, so the whole
  // embed goes inert there (no focus, no taps on controls a thumb can't hit)
  const [small, setSmall] = useState(false);

  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 1440));
    ro.observe(el);
    const mq = window.matchMedia("(max-width: 767px)");
    const onMq = () => setSmall(mq.matches);
    onMq();
    mq.addEventListener("change", onMq);
    return () => {
      ro.disconnect();
      mq.removeEventListener("change", onMq);
    };
  }, []);

  return (
    <div
      ref={boxRef}
      // bare: no border/rounding of its own — a device bezel supplies the frame
      className={
        "relative w-full overflow-hidden " +
        (bare ? "" : "rounded-2xl border border-stroke ") +
        className
      }
      style={{ aspectRatio: "1440 / 1024" }}
    >
      {scale > 0 && (
        <div
          inert={small ? "" : undefined}
          style={{ width: 1440, height: 1024, transform: `scale(${scale})`, transformOrigin: "top left" }}
        >
          <FocusScreen />
        </div>
      )}
    </div>
  );
}

export default function FocusScreen() {
  const [secondsLeft, setSecondsLeft] = useState(SESSION);
  const [running, setRunning] = useState(true);
  // chalkboard write-in sequence: which line is being chalked (0..5), 6 = done
  const [step, setStep] = useState(REDUCE ? 9 : 0);
  const next = (i) => () => setStep((s) => Math.max(s, i + 1));
  const videoRef = useRef(null);

  // countdown — stops itself at 0
  useEffect(() => {
    if (!running || secondsLeft === 0) return;
    const id = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, secondsLeft === 0]);

  // machine brews only while the timer runs
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    if (running && secondsLeft > 0) v.play().catch(() => {});
    else v.pause();
  }, [running, secondsLeft === 0]);

  const restart = () => {
    setSecondsLeft(SESSION);
    setRunning(true);
  };
  const skip = () => {
    setSecondsLeft(0);
    setRunning(false);
  };

  return (
    <div className="relative mx-auto h-[1024px] w-[1440px] overflow-hidden bg-white">
      {/* marquee keyframes, scoped to this screen */}
      <style>{`
        @keyframes ll-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
        .ll-marquee { animation: ll-marquee 12s linear infinite; }
        .ll-marquee:hover { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .ll-marquee { animation: none; } }
      `}</style>

      {/* backdrop — two stacked copies, as in the frame (counter strip shows below) */}
      <img src={A + "backdrop.png"} alt="" style={PIX} className="absolute left-[-86px] top-0 h-[1024px] w-[1526px] max-w-none object-cover" />
      <img src={A + "backdrop.png"} alt="" style={PIX} className="absolute left-[-86px] top-[-72px] h-[1024px] w-[1526px] max-w-none object-cover" />

      {/* contact shadows */}
      <Shadow x={100} y={872} w={430} h={16} />
      <Shadow x={1002} y={856} w={290} h={13} />
      <Shadow x={1272} y={800} w={190} h={11} />
      <Shadow x={580} y={747} w={280} h={14} />

      {/* espresso machine — the brew loop, in the sprite's exact box */}
      <video
        ref={videoRef}
        poster="/espresso-brew-poster.png"
        autoPlay
        loop
        muted
        playsInline
        // bg-removed export is flattened to pure white (mp4 can't carry alpha);
        // multiply knocks it out, brightness(1.02) guards h264 compression
        // wobble around the white. A yuva420p webm would drop both hacks.
        style={{ ...PIX, mixBlendMode: "multiply", filter: "brightness(1.02)" }}
        className="absolute left-[508px] top-[336px] size-[424.8px] object-cover"
      >
        <source src="/espresso-brew.mp4" type="video/mp4" />
      </video>

      {/* counter sprites */}
      <img src={A + "pastry-case.png"} alt="" style={PIX} className="absolute left-[82px] top-[372px] size-[468.9px] max-w-none object-cover" />
      <img src={A + "plant.png"} alt="" style={PIX} className="absolute left-[1242px] top-[512px] size-[243px] max-w-none object-cover" />
      <img src={A + "caddy.png"} alt="" style={PIX} className="absolute left-[980px] top-[451px] size-[365px] max-w-none object-cover" />
      <img src={A + "menu-lamp.png"} alt="" style={PIX} className="absolute left-[26px] top-[-72px] size-[580px] max-w-none object-cover" />

      {/* menu board: tasks */}
      {/* leading-[1.15] ≈ Figma's "normal" for Jersey 25; browser normal is
          looser and pushed the list off the board */}
      <div className="absolute left-[111px] top-[118px] flex w-[409px] flex-col items-start gap-[12px] [&_p]:leading-[1.15]">
        <p className="font-['Jersey_25'] text-[30px] text-[#f5f0e6]">
          <Chalk text="MY TASKS" start={step >= 0} onDone={next(0)} />
        </p>
        <div className="h-[2px] w-[10px]" />
        <div className="flex items-center gap-[10px] text-[#ffb848]">
          <p
            className="font-['Jersey_25'] text-[22px]"
            style={{ textShadow: "0px 0px 14px rgba(255,184,72,0.8)" }}
          >
            <Chalk text="MATH" start={step >= 1} onDone={next(1)} />
          </p>
          {/* status fades in once the subject is written */}
          <p
            className="font-['Jersey_25'] text-[16px] transition-opacity duration-500"
            style={REDUCE ? undefined : { opacity: step >= 2 ? 1 : 0 }}
          >
            · brewing
          </p>
        </div>
        <TaskRow start={step >= 2} onDone={next(2)}>PRACTICE MIDTERM</TaskRow>
        <TaskRow start={step >= 3} onDone={next(3)}>FINISH REVIEW FOR EXAM</TaskRow>
        <div className="h-[6px] w-[10px]" />
        <p className="font-['Jersey_25'] text-[22px] text-[#f5f0e6]">
          <Chalk text="SCIENCE" start={step >= 4} onDone={next(4)} />
        </p>
        <TaskRow start={step >= 5} onDone={next(5)}>PRACTICE MIDTERM</TaskRow>
        <p
          className="font-['Jersey_25'] text-[16px] text-[#f5f0e6] opacity-55 transition-opacity duration-500"
          style={REDUCE ? undefined : { opacity: step >= 6 ? 0.55 : 0 }}
        >
          + ADD TASK
        </p>
      </div>

      {/* top-right buttons */}
      <button type="button" className="absolute left-[965px] top-[119px] flex items-center gap-[8px] rounded-[10px] bg-[#1c1b19] px-[20px] py-[8px]">
        <img src={A + "icon-customize.svg"} alt="" className="size-[24px]" />
        <span className="font-['Jersey_25'] text-[22px] leading-none text-[#ffb848]">CUSTOMIZE</span>
      </button>
      <button type="button" className="absolute left-[1143px] top-[119px] flex items-center gap-[8px] rounded-[10px] bg-[#1c1b19] px-[20px] py-[8px]">
        <img src={A + "icon-statistics.svg"} alt="" className="size-[24px]" />
        <span className="font-['Jersey_25'] text-[22px] leading-none text-[#f5f0e6]">STATISTICS</span>
      </button>
      <button type="button" aria-label="Sound" className="absolute left-[1320px] top-[119px] flex items-center rounded-[10px] bg-[#1c1b19] p-[9px]">
        <img src={A + "icon-sound.svg"} alt="" className="size-[22px]" />
      </button>
      <button type="button" aria-label="Settings" className="absolute left-[1368px] top-[119px] flex items-center rounded-[10px] bg-[#1c1b19] p-[9px]">
        <img src={A + "icon-settings.svg"} alt="" className="size-[22px]" />
      </button>

      {/* hanging wordmark sign — new logo lockup (Figma 636:464): plaque on two
          rods, pixel Cup Mark drawn in CSS rects, no image asset */}
      <div aria-hidden className="absolute left-[1176px] top-0 h-[18.2px] w-[2.1px] bg-[#1c1b19]" />
      <div aria-hidden className="absolute left-[1344px] top-0 h-[18.2px] w-[2.1px] bg-[#1c1b19]" />
      <div className="absolute left-[1112px] top-[18px] h-[75px] w-[296px] rounded-[9.8px] bg-[#1c1b19]">
        <div className="absolute left-[20px] top-[15px] flex items-center gap-[12px]">
          {/* Cup Mark: ivory cup + saucer + handle, amber coffee, 3 steam wisps */}
          <div aria-hidden className="relative size-[39.2px]">
            <span className="absolute left-[5.6px] top-[18.2px] h-[15.4px] w-[25.2px] bg-[#f5f0e6]" />
            <span className="absolute left-[8.4px] top-[33.6px] h-[2.8px] w-[19.6px] bg-[#f5f0e6]" />
            <span className="absolute left-[30.8px] top-[21px] h-[8.4px] w-[5.6px] bg-[#f5f0e6]" />
            <span className="absolute left-[8.4px] top-[18.2px] h-[4.2px] w-[19.6px] bg-[#ffb848]" />
            <span className="absolute left-[12.6px] top-[4.2px] h-[5.6px] w-[2.8px] bg-[#ffb848]/90" />
            <span className="absolute left-[18.2px] top-[1.4px] h-[5.6px] w-[2.8px] bg-[#ffb848]/70" />
            <span className="absolute left-[23.8px] top-[4.2px] h-[5.6px] w-[2.8px] bg-[#ffb848]/50" />
          </div>
          <p className="font-['Jersey_25'] text-[40px] leading-none text-[#f5f0e6]">LATTE LEARN</p>
        </div>
      </div>

      {/* timer panel */}
      <div className="absolute left-[calc(50%+2px)] top-[806px] h-[201px] w-[338px] -translate-x-1/2 rounded-[16px] bg-[rgba(28,27,25,0.8)]">
        <p className="absolute left-[169px] top-[15px] w-[248px] -translate-x-1/2 text-center font-['Jersey_25'] text-[20px] text-[#f5f0e6] opacity-85">
          POMODORO
        </p>
        <p
          className="absolute left-[169px] top-[74.5px] w-[248px] -translate-x-1/2 -translate-y-1/2 text-center font-['Jersey_10'] text-[84px] leading-none text-[#f5f0e6]"
          style={{ fontVariantNumeric: "tabular-nums" }}
        >
          {fmt(secondsLeft)}
        </p>

        {/* brew bar: time REMAINING — starts full, drains left-anchored */}
        <div className="absolute left-[46px] top-[118px] h-[12px] w-[248px] overflow-hidden rounded-[3px] bg-[rgba(245,240,230,0.16)]">
          <div
            className="absolute left-0 top-0 h-[12px] rounded-[3px] bg-[#ffb848]"
            style={{ width: `${(secondsLeft / SESSION) * 100}%`, transition: "width 1s linear" }}
          />
          {[25, 50, 74, 99, 124, 149, 174, 198, 223].map((x) => (
            <span key={x} className="absolute top-0 h-[12px] w-[2px] bg-[rgba(28,27,25,0.55)]" style={{ left: x }} />
          ))}
        </div>

        {/* controls */}
        <div className="absolute left-[85px] top-[146px] flex items-start gap-[24px]">
          <button type="button" aria-label="Restart" onClick={restart} className="relative size-[40px] rounded-full bg-[#ffb848]">
            <img src={A + "icon-restart.svg"} alt="" className="absolute left-[10px] top-[10px] size-[20px]" />
          </button>
          <button
            type="button"
            aria-label={running ? "Pause" : "Play"}
            onClick={() => secondsLeft > 0 && setRunning((r) => !r)}
            className="relative size-[40px] rounded-full bg-[#ffb848]"
            style={running ? undefined : { opacity: 0.7 }}
          >
            <img src={A + "icon-pause.svg"} alt="" className="absolute left-[10px] top-[10px] size-[20px]" />
          </button>
          <button type="button" aria-label="Skip session" onClick={skip} className="relative size-[40px] rounded-full bg-[#ffb848]">
            <img src={A + "icon-skip.svg"} alt="" className="absolute left-[10px] top-[10px] size-[20px]" />
          </button>
        </div>
      </div>

      {/* music pill: marquee, pauses on hover */}
      <div className="absolute left-[1126px] top-[956px] h-[36px] w-[282px] rounded-full bg-[#1c1b19]">
        <img src={A + "icon-music.svg"} alt="" className="absolute left-[14px] top-[8px] size-[20px]" />
        {/* flex-centered vertically — Figma's top-9 assumed its own font metrics,
            the browser's Jersey 25 line box is taller and sat the text low */}
        <div className="absolute left-[44px] top-0 flex h-[36px] w-[226px] items-center overflow-hidden">
          <p className="ll-marquee whitespace-nowrap font-['Jersey_25'] text-[19px] leading-none text-[#f5f0e6]">
            {"CAFÉ PLAYLIST · NOW PLAYING · CAFÉ PLAYLIST · NOW PLAYING · "}
          </p>
        </div>
      </div>
    </div>
  );
}
