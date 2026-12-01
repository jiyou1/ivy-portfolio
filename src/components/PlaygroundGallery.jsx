import { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import KoiPond from "./KoiPond";
import { FamilyDrawerPreview, FontLibraryPreview } from "./PlaygroundPreviews";

const STUDIES = [
  { title: "Family Drawer", description: "A membership drawer that opens to a digital card.", Preview: FamilyDrawerPreview },
  { title: "My Font Library", description: "A typography study about remaking my favorite designs.", Preview: FontLibraryPreview },
];

const THUMBNAIL_SPRING = { type: "spring", stiffness: 320, damping: 30 };

function PreviewTile({ title, description, Preview }) {
  const detailsId = useId();
  const reduce = useReducedMotion();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [playing, setPlaying] = useState(false);
  const active = hovered || focused || playing;

  return (
    <motion.div
      className="playground-card relative isolate overflow-hidden"
      data-preview-open={active}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
    >
      <motion.div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        initial={false}
        animate={{ scale: active && !reduce ? 1.035 : 1 }}
        transition={reduce ? { duration: 0 } : THUMBNAIL_SPRING}
      >
        <Preview active={active} />
      </motion.div>
      <button
        type="button"
        className="playground-card-hit absolute inset-0 z-10 w-full"
        aria-label={title}
        aria-describedby={detailsId}
        aria-pressed={playing}
        onFocus={(event) => setFocused(event.currentTarget.matches(":focus-visible"))}
        onBlur={() => {
          setFocused(false);
          setPlaying(false);
        }}
        onClick={() => setPlaying((current) => !current)}
      />
      <div className="playground-card-details" id={detailsId}>
        <span className="block font-semibold">{title}</span>
        <span className="block text-grayt">{description}</span>
      </div>
    </motion.div>
  );
}

export default function PlaygroundGallery({ labelledBy }) {
  return (
    <div role="group" aria-labelledby={labelledBy} className="playground-grid">
      {STUDIES.map((study) => <PreviewTile key={study.title} {...study} />)}
      <div className="playground-card playground-card-pond relative isolate overflow-hidden" role="img" aria-label="Koi pond">
        <KoiPond />
      </div>
    </div>
  );
}
