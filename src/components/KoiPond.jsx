import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

export default function KoiPond() {
  const canvas = useRef(null);
  const nearby = useInView(canvas, { once: true, margin: "160px" });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!nearby) return;
    let cancelled = false;
    let dispose;
    import("../playground/koiPond")
      .then(({ mountKoiPond }) => {
        if (cancelled) return;
        const surface = canvas.current;
        dispose = mountKoiPond(surface, surface.closest(".playground-card"), setReady);
      })
      .catch(() => {
        if (!cancelled) setReady(false);
      });
    return () => {
      cancelled = true;
      dispose?.();
    };
  }, [nearby]);

  return (
    <>
      <img src="/playground/koi-pond.webp" alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
      <canvas
        ref={canvas}
        aria-hidden="true"
        className="absolute inset-0 block h-full w-full"
        style={{ visibility: ready ? "visible" : "hidden" }}
      />
    </>
  );
}
