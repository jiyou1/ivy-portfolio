export const PROJECTS = [
  {
    slug: "icoi",
    label: "Operational portal · Client project",
    title: "ICOI Membership Portal",
    desc: "End-to-end design and React build of a membership management system, delivered for a real client's daily operations with full handoff.",
    tags: ["Design Systems", "React", "Stakeholder Interviews"],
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
    tags: ["Wireframing", "Prototyping", "Interaction Design"],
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
    tags: ["User Interviews", "Usability Testing", "Affinity Mapping"],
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
    tags: ["Design Systems", "HTML", "CSS"],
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

const SELECTED_WORK_COPY = [
  {
    slug: "icoi",
    label: "ENTERPRISE UX · UI/UX LEAD",
    desc: "Designed and shipped a membership management platform for a 500+ member nonprofit, translating complex organizational policies into intuitive digital workflows.",
    tags: ["Product Strategy", "Design Systems", "React"],
  },
  {
    slug: "roomietask",
    label: "MOBILE PRODUCT · UX RESEARCHER",
    desc: "Designed a shared living experience that makes household responsibilities visible and equitable, informed by 41 survey participants and 5 moderated usability sessions.",
    tags: ["UX Research", "Interaction Design", "Usability Testing"],
  },
  {
    slug: "lattelearn",
    label: "CONSUMER PRODUCT · PM & DESIGN LEAD",
    desc: "Reimagined the café study experience as an interactive desktop app for focused work. Owned the end-to-end design while leading a 9-person cross-functional team.",
    tags: ["0-to-1 Design", "Interaction Design", "Visual Design"],
  },
  {
    slug: "designathon",
    label: "WEB EXPERIENCE · UI/UX DESIGNER",
    desc: "Designed and shipped a responsive event website for one of Southern California's largest collegiate design hackathons, supporting an event with 250+ participants.",
    tags: ["Responsive Design", "Design Systems", "Developer Handoff"],
  },
];

export const SELECTED_WORK = SELECTED_WORK_COPY.map((copy) => ({
  ...HOME_PROJECTS.find(({ slug }) => slug === copy.slug),
  ...copy,
}));
