import { useId } from "react";
import { buildSvg } from "runeicons";

/* RuneIcons wrapper (framework-free package; the React one needs React 19).
   - ids starting with "glass-" render the glass style, re-toned from the
     set's frosted grays into sky blue and candy brights. `hue` picks the
     family; on="dark" uses the lighter versions.
   - anything else renders the line style in a single color (currentColor,
     with the second tone as a lighter tint of the same color) */
const HUES = {
  // sky blue and candy brights: [bright fill, saturated fill, deep accent, deepest accent]
  sky: { light: ["#45BEFF", "#2F8CFF", "#0B4FA8", "#083A7D"], dark: ["#9BDDFF", "#5FB4FF", "#2F8CFF", "#0B4FA8"] },
  pink: { light: ["#FF7CC2", "#FF4FA3", "#A8125F", "#7A0C45"], dark: ["#FFB5DC", "#FF7CC2", "#FF4FA3", "#A8125F"] },
  lemon: { light: ["#FFD84D", "#FFB020", "#9A5B00", "#6E4000"], dark: ["#FFEB94", "#FFD84D", "#FFB020", "#9A5B00"] },
  mint: { light: ["#5FE3A6", "#22C58B", "#0A6444", "#064630"], dark: ["#A6F2CF", "#5FE3A6", "#22C58B", "#0A6444"] },
  grape: { light: ["#AE93FF", "#8566F2", "#4322A6", "#2E1778"], dark: ["#D0C0FF", "#AE93FF", "#8566F2", "#4322A6"] },
  tangerine: { light: ["#FFA552", "#FF7A3D", "#9A3F08", "#6E2C05"], dark: ["#FFC894", "#FFA552", "#FF7A3D", "#9A3F08"] },
};

export default function RuneIcon({ id, size = 20, hue = "sky", on = "light", className = "" }) {
  const instanceId = useId();
  const glass = id.startsWith("glass-");
  let svg = buildSvg(id, glass ? "glass" : "duotone", size);
  if (!svg) return null;
  if (glass) {
    const [a, b, c, d] = (HUES[hue] || HUES.sky)[on === "dark" ? "dark" : "light"];
    // two passes via placeholders so one replacement never feeds another
    svg = svg
      .replaceAll("#E3E3E3", "@A@").replaceAll("#BBBBC0", "@B@").replaceAll("#575757", "@C@").replaceAll("#151515", "@D@")
      .replaceAll("@A@", a).replaceAll("@B@", b).replaceAll("@C@", c).replaceAll("@D@", d);
  } else {
    svg = svg
      .replaceAll("#DDDDDD", "currentColor")
      .replaceAll("#A4A5A6", "color-mix(in oklab, currentColor 55%, transparent)");
  }
  if (id === "glass-file-download") {
    // Scope fragment IDs to each icon and clip both arrow strokes in the 24-unit viewBox.
    const prefix = `download-${instanceId}`;
    const clipId = `${prefix}-arrow-window`;
    svg = svg
      .replaceAll("glass-file-download--", `${prefix}-`)
      .replace("<defs>", `<defs><clipPath id="${clipId}" clipPathUnits="userSpaceOnUse">
        <rect x="8.5" y="11.5" width="8" height="10" />
      </clipPath>`)
      .replace(/<path d="M12(?:\.5 14| 13\.75)V[^"]*"[^>]*\/>/g, (path) =>
        `<g clip-path="url(#${clipId})">
          <g class="download-arrow">${path}<g transform="translate(0 -10)">${path}</g></g>
        </g>`
      );
  }
  return (
    <span
      aria-hidden="true"
      className={"inline-flex shrink-0 " + className}
      style={glass ? { filter: "drop-shadow(0 2px 3px rgba(1,1,16,0.2))" } : undefined}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
