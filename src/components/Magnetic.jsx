import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/* Magnetic wrapper: the child drifts toward the cursor by `strength` × the
   cursor's offset from the element's resting center, and springs back when
   the cursor leaves. The outer span never moves, so the offset is always
   measured from the resting position (measuring the moving element would
   shrink the pull to less than `strength`). Mouse only; off under reduced
   motion. */
export default function Magnetic({ children, strength = 0.3 }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const spring = { stiffness: 260, damping: 16, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const onMove = (e) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const onLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <span className="inline-flex" onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.span className="inline-flex" style={{ x: sx, y: sy }}>
        {children}
      </motion.span>
    </span>
  );
}
