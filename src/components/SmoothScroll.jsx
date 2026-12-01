import { useEffect } from "react";
import Lenis from "lenis";

const SCROLL_KEYS = new Set([
  "ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Tab",
]);

export default function SmoothScroll() {
  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let lenis;

    function cancelGlide() {
      if (lenis?.isScrolling !== "smooth") return;
      lenis.stop();
      lenis.start();
    }

    function onKeyDown(event) {
      if (SCROLL_KEYS.has(event.key)) cancelGlide();
    }

    function updateMotion() {
      lenis?.destroy();
      lenis = reduceMotion.matches ? undefined : new Lenis({
        autoRaf: true,
        lerp: 0.16,
        allowNestedScroll: true,
        syncTouch: false,
        virtualScroll: ({ deltaX, deltaY, event }) => {
          if (event.type !== "wheel") return true;
          if (event.defaultPrevented || !event.cancelable || event.ctrlKey || event.shiftKey ||
              Math.abs(deltaX) > Math.abs(deltaY) || document.body.style.overflow === "hidden") {
            return false;
          }

          // Start a reversed gesture from the visible position, dropping the old wheel input.
          const remaining = lenis.targetScroll - lenis.actualScroll;
          if (deltaY * remaining < 0) cancelGlide();
          return true;
        },
      });
    }

    updateMotion();
    reduceMotion.addEventListener("change", updateMotion);
    // Hand control back before native links, keyboard scrolling, or a scrollbar drag.
    window.addEventListener("pointerdown", cancelGlide, true);
    window.addEventListener("click", cancelGlide, true);
    window.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("popstate", cancelGlide);

    return () => {
      lenis?.destroy();
      reduceMotion.removeEventListener("change", updateMotion);
      window.removeEventListener("pointerdown", cancelGlide, true);
      window.removeEventListener("click", cancelGlide, true);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("popstate", cancelGlide);
    };
  }, []);

  return null;
}
