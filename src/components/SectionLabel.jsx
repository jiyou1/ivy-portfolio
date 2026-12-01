import RuneIcon from "./RuneIcon";

/* Section eyebrow: glass icon + label in caps (set slightly tight, -2%),
   sits 16px above the section heading. */
export default function SectionLabel({ icon, hue, children }) {
  return (
    <p className="inline-flex items-center gap-2 text-label font-semibold uppercase tracking-[-0.02em] text-grayt">
      {icon && <RuneIcon id={icon} size={24} hue={hue} />}
      {children}
    </p>
  );
}
