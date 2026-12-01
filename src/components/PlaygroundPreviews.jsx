import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { CreditCard, DesignNib, NavArrowRight, PrivacyPolicy, Star } from "iconoir-react";
import { Stage } from "../stageshow/kit/stage";

const CLOSED = { step: "profile" };
const OPEN = { step: "drawer" };
const SPRING = { type: "spring", stiffness: 330, damping: 34 };

async function showMembership(a) {
  await a.wait(130);
  await a.click("membership");
  await a.set(OPEN);
  await a.wait(680);
  await a.click("show-card");
  await a.set({ step: "card" });
}

export function FamilyDrawerPreview({ active }) {
  const reduce = useReducedMotion();

  return (
    <div className="family-preview" data-playing={active && !reduce}>
      <Stage
        width={320}
        height={270}
        fill
        theme="dark"
        initial={CLOSED}
        poster={CLOSED}
        script={active ? showMembership : undefined}
        cursor={{ at: { x: 12, y: 245 }, ripple: true }}
        play="once"
      >
        {({ step }) => (
          <div className="family-preview-scene">
            <div className="family-preview-profile">
              <span className="family-preview-kicker">Guest</span>
              <strong>Gold Member</strong>
              <span>42,300 points</span>
            </div>
            <div className="family-preview-row"><PrivacyPolicy width={15} height={15} />Privacy <NavArrowRight width={14} height={14} /></div>
            <div className="family-preview-row" data-target="membership"><Star width={15} height={15} />Membership <NavArrowRight width={14} height={14} /></div>
            <AnimatePresence>
              {step !== "profile" && (
                <motion.div
                  className="family-preview-drawer"
                  initial={reduce ? false : { opacity: 0, y: 82 }}
                  animate={{ opacity: 1, y: 0, height: step === "card" ? 126 : 156 }}
                  exit={reduce ? { opacity: 0 } : { opacity: 0, y: 70 }}
                  transition={reduce ? { duration: 0 } : SPRING}
                >
                  <CreditCard width={20} height={20} aria-hidden="true" />
                  <strong>Membership Card</strong>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {step === "card" ? (
                      <motion.span key="id" className="family-preview-kicker" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        Gold Member · 42,300 points
                      </motion.span>
                    ) : (
                      <motion.div key="details" className="family-preview-details" exit={{ opacity: 0 }}>
                        <span>Show your digital card at the front desk.</span>
                        <span className="family-preview-action" data-target="show-card">Show Card</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </Stage>
      <img
        className="playground-preview-poster"
        src="/playground/family-drawer.webp"
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

const typography = {
  rest: { opacity: 1, y: 0 },
  enter: { opacity: [0, 1], y: [8, 0], transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] } },
};

export function FontLibraryPreview({ active }) {
  const reduce = useReducedMotion();
  const animation = active && !reduce ? "enter" : "rest";

  return (
    <div className="font-library-preview" data-playing={animation === "enter"}>
      <div className="font-library-body">
        <motion.div className="font-library-dots" initial={false} animate={animation} variants={typography}>
          <span /><span /><span />
        </motion.div>
        <motion.div
          className="font-library-heading"
          initial={false}
          animate={animation}
          variants={typography}
        >
          <span className="font-library-symbol">Aa <DesignNib aria-hidden="true" /></span>
          <strong>My Font Library</strong>
        </motion.div>
        <motion.span
          className="font-library-copy"
          initial={false}
          animate={animation}
          variants={{ ...typography, enter: { ...typography.enter, transition: { ...typography.enter.transition, delay: 0.08 } } }}
        >
          Remaking my Favorite Designs<br />to grow <em>taste</em>
        </motion.span>
      </div>
      <img
        className="playground-preview-poster"
        src="/playground/my-font-library.webp"
        alt=""
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}
