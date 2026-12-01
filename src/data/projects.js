export const PROJECTS = [
  {
    slug: "icoi",
    label: "Operational portal · Client project",
    title: "ICOI Membership Portal",
    desc: "End-to-end design and React build of a membership management system, delivered for a real client's daily operations with full handoff.",
    tags: "UI/UX · React · Design systems",
    // Cover renders `video` as an autoplay/muted/loop/playsInline element; the
    // poster is the video's first frame so there's no flash before it plays.
    cover: "/covers/icoi.png",
    thumb: "#C1352B", // red placeholder before the cover loads
    href: "/work/icoi",
    external: false,
    skills: ["Figma", "Design Systems", "Prototyping", "Stakeholder Interviews", "HTML", "CSS", "React", "Tailwind CSS"],
  },
  {
    slug: "lattelearn",
    label: "Productivity app · PM & design lead",
    title: "LatteLearn",
    desc: "A focus companion that brings the café study experience home. Led a 9-person team from concept to a packaged desktop app.",
    tags: "UI/UX · Electron · PM",
    cover: "/covers/lattelearn.png",
    thumb: "#3B2A1E", // dark brown placeholder before the cover loads
    href: "/work/lattelearn",
    external: false,
    skills: ["Figma", "Wireframing", "Prototyping", "Interaction Design"],
  },
  {
    slug: "roomietask",
    label: "UX research · HCI process",
    title: "RoomieTask",
    desc: "Shared task coordination app designed through surveys, interviews, affinity mapping, prototyping, and moderated usability testing.",
    tags: "Research · Prototyping · Testing",
    cover: "/covers/roomietask.png",
    thumb: "#F6C6D8", // pastel pink placeholder before the cover loads
    href: "/work/roomietask",
    external: false,
    skills: ["Figma", "FigJam", "Surveys", "User Interviews", "Affinity Mapping", "Usability Testing", "Wireframing", "Prototyping"],
  },
  {
    slug: "designathon",
    label: "Event platform · Design at UCI",
    title: "Design-a-thon",
    desc: "Website and event experience for UCI's largest student design event, serving 250+ participants with a 4-person design team.",
    tags: "UI/UX · Web design · Branding",
    cover: "/covers/designathon.png",
    thumb: "#0047AB", // cobalt blue placeholder before the cover loads
    coverPosition: "center 30%",
    href: "/work/designathon",
    external: false,
    // Case study still in progress: the home card is unlinked and badges
    // "Case study coming". Delete this line to publish.
    brewing: true,
    skills: ["Figma", "Design Systems", "HTML", "CSS"],
  },
];

export const HOME_PROJECTS = PROJECTS.filter((p) => p.home !== false);
