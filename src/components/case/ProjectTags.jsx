import { PROJECTS } from "../../data/projects";

/* The project's skill tags, shown in the case study's top block. Same source
   as the home card, so the claim reads identically in both places. */
export default function ProjectTags({ slug }) {
  const tags = PROJECTS.find((p) => p.slug === slug)?.tags;
  if (!tags) return null;
  return <p className="mt-6 text-label font-medium text-grayt">{tags.join(" · ")}</p>;
}
