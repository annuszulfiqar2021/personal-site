// Site copy. To add a paper, add an entry to `publications`.

export type Link = { label: string; href: string };

// Matches the three areas named in the bio.
export type Area = "cloud" | "ml-for-systems" | "systems-for-ml";

export type Cell = [x: number, y: number, width: number, height: number];

export type Publication = {
  area: Area;
  venue: string;
  toAppear?: boolean;
  year: number;
  title: string;
  authors: string;
  // Terms for this paper's own ideas. They ride through the animation.
  keywords: string[];
  note?: string;
  award?: string;
  image: { src: string; width: number; height: number };
  links: Link[];
  media?: Link[];
  // Where each box sits on the jigsaw board: [x, y, width, height] on a board
  // 944 wide. Leave 12 between boxes of one paper and 44 between papers,
  // and make every step in a group's outline at least 92.
  // Links follow in order, then the award. Media coverage shares one box.
  // `row` sets the figure beside the title, at the width it gives.
  layout: { row?: number; paper: Cell; links: Cell[]; award?: Cell; media?: Cell };
};

export const name = "Annus Zulfiqar";

export const bio: (string | { text: string; href: string } | { text: string; area: Area })[][] = [
  [
    "I am a Co-Founder and Research Scientist building an AI infrastructure startup in stealth. Previously, I graduated from the University of Michigan, Ann Arbor, where I completed my PhD in Computer Science and Engineering, advised by professor ",
    { text: "Muhammad Shahbaz", href: "https://gitlab.com/mshahbaz/mshahbaz.gitlab.io/-/wikis/home" },
    ".",
  ],
  [
    "In graduate school, I focused on rethinking data plane architectures and algorithms to build scalable networked systems that overcome traditional resource limitations and adapt quickly to dynamic network conditions.",
  ],
  [
    "Around this central theme, my research has spanned ",
    { text: "Cloud Networking", area: "cloud" },
    " (NSDI’27, ASPLOS’25, SIGCOMM CCR’23), ",
    { text: "ML for Systems", area: "ml-for-systems" },
    " (NSDI’26, ASPLOS’23), and ",
    { text: "Systems for ML", area: "systems-for-ml" },
    " (ASPLOS’27, IEEE CAL’25, Arxiv’25).",
  ],
];

export const profileLinks: Link[] = [
  { label: "CV", href: "https://annuszulfiqar2021.github.io/files/AnnusZulfiqarCV.pdf" },
  { label: "Scholar", href: "https://scholar.google.com/citations?user=4Z5gV_0AAAAJ&hl=en&oi=ao" },
  { label: "Github", href: "https://github.com/annuszulfiqar2021" },
  { label: "Email", href: "mailto:annuszulfiqar@gmail.com" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/annuszulfiqar/" },
  { label: "DBLP", href: "https://dblp.org/pid/255/7879.html" },
];

const papers = "https://annuszulfiqar2021.github.io/papers";

// Year pieces on the same board. Each opens a section that is a full rectangle,
// so a new year can be added by shifting the ones below it.
export const years: { year: number; cell: Cell }[] = [
  { year: 2027, cell: [14, 14, 154, 160] },
  { year: 2026, cell: [14, 518, 154, 160] },
  { year: 2025, cell: [14, 1457, 154, 160] },
  { year: 2024, cell: [14, 2467, 154, 160] },
  { year: 2023, cell: [14, 2805, 154, 160] },
];

export const publications: Publication[] = [
  {
    area: "cloud",
    venue: "NSDI 2027",
    toAppear: true,
    year: 2027,
    layout: { paper: [212, 14, 384, 460], links: [[14, 218, 186, 256]] },
    title: "Incremental Cache Eviction for Modern vSwitches",
    authors: "Annus Zulfiqar, Ben Pfaff, Gianni Antichi, and Muhammad Shahbaz",
    keywords: ["vSwitch cache eviction", "Incremental view maintenance", "DBSP", "Incremental circuits", "Cache as a materialized view", "Time-to-eviction", "Early-exit gates"],
    image: { src: "/images/sable.png", width: 1800, height: 1407 },
    links: [{ label: "Code", href: "https://sable-incremental-cache-eviction.github.io/" }],
  },
  {
    area: "systems-for-ml",
    venue: "ASPLOS 2027",
    toAppear: true,
    year: 2027,
    layout: { paper: [640, 14, 290, 460], links: [] },
    title: "Direxis: A Domain-Specific RDMA NIC Architecture for Distributed ML",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, and Muhammad Shahbaz",
    keywords: ["Domain-specific RDMA NIC", "Bounded-loss communication", "Bounded completion"],
    image: { src: "/images/direxis.png", width: 1800, height: 1814 },
    links: [],
  },
  {
    area: "cloud",
    venue: "PhD Dissertation",
    year: 2026,
    layout: { row: 228, paper: [212, 518, 566, 252], links: [[790, 518, 140, 166], [790, 696, 140, 166]] },
    title: "Rearchitecting the End Host Network for the Terabit Per Second Era",
    authors: "Annus Zulfiqar",
    keywords: ["Terabit-per-second vSwitches", "SmartNIC-native caching", "Multi-table SmartNIC cache", "Sub-traversal caching", "Pipeline-aware locality", "Incremental cache eviction", "vSwitch fast path", "vSwitch update path"],
    image: { src: "/images/dissertation.png", width: 1528, height: 1256 },
    links: [
      { label: "PDF", href: `${papers}/zulfiqar-dissertation.pdf` },
      { label: "Slides", href: `${papers}/final-defense-v2.0.pdf` },
    ],
  },
  {
    area: "ml-for-systems",
    venue: "NSDI 2026",
    year: 2026,
    layout: { paper: [180, 814, 566, 338], links: [[14, 722, 154, 209], [14, 943, 154, 209], [758, 906, 172, 117], [758, 1035, 172, 117]] },
    title: "SpliDT: Partitioned Decision Trees for Scalable Stateful Inference at Line Rate",
    authors: "Murayyiam Parvez*, Annus Zulfiqar*, Roman Beltiukov, Shir Landau-Feibish, Walter Willinger, Arpit Gupta, Muhammad Shahbaz",
    note: "(*co-primary author)",
    keywords: ["Partitioned decision trees", "Partitioned inference", "Line rate inference", "Bayesian design search"],
    image: { src: "/images/splidt.png", width: 1836, height: 670 },
    links: [
      { label: "Paper", href: `${papers}/splidt-cr.pdf` },
      { label: "Extended Abstract", href: `${papers}/splidt-poster.pdf` },
      { label: "Poster", href: `${papers}/branchpipe-nsdi.pdf` },
      { label: "SIGCOMM Shorts", href: "https://dl.acm.org/doi/epdf/10.1145/3718958.3750475" },
    ],
  },
  {
    area: "systems-for-ml",
    venue: "SIGCOMM NAIC 2026",
    year: 2026,
    layout: { row: 360, paper: [14, 1196, 718, 217], links: [[744, 1196, 186, 102], [744, 1310, 186, 103]] },
    title: "Towards Network-Efficient Cross-Regional Inference via Learned Activation Compression",
    authors: "Regan McDonald, Marilyn Rego, Ertza Warraich, Annus Zulfiqar, and Muhammad Shahbaz",
    keywords: ["Learned activation compression", "Cross-regional inference"],
    image: { src: "/images/naic.png", width: 1800, height: 885 },
    links: [
      { label: "Paper", href: "https://dl.acm.org/doi/10.1145/3789240.3828744" },
      { label: "Slides", href: `${papers}/sigcomm-2026-feather-slides.pdf` },
    ],
  },
  {
    area: "systems-for-ml",
    venue: "arXiv 2025",
    year: 2025,
    layout: { paper: [624, 1457, 306, 310], links: [[624, 1779, 104, 84]] },
    title: "OptiNIC: A Resilient and Tail-Optimal RDMA NIC for Distributed ML Workloads",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, Muhammad Shahbaz",
    keywords: ["Tail-optimal RDMA", "Best-effort RDMA transport", "Bounded completion", "NIC fault resilience"],
    image: { src: "/images/optinic.png", width: 1914, height: 865 },
    links: [{ label: "Paper", href: "https://arxiv.org/abs/2512.22743" }],
  },
  {
    area: "systems-for-ml",
    venue: "IEEE CAL 2025",
    year: 2025,
    layout: { paper: [624, 1907, 306, 292], links: [[624, 2211, 150, 84]], award: [772, 1811, 158, 84] },
    title: "Reimagining RDMA Through the Lens of ML",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, and Muhammad Shahbaz",
    award: "Broadcom Research Award",
    keywords: ["ML-centric RDMA transport", "Loss-tolerant ML", "NIC fault resilience"],
    image: { src: "/images/ieee-cal.png", width: 1503, height: 715 },
    links: [{ label: "Paper", href: "https://www.computer.org/csdl/journal/ca/5555/01/11214426/2b1fldkBhXW" }],
  },
  {
    area: "cloud",
    venue: "ASPLOS 2025",
    year: 2025,
    layout: {
      paper: [212, 1457, 368, 508],
      links: [[14, 1661, 186, 146], [818, 2243, 112, 180], [14, 1977, 277, 222], [303, 1977, 277, 222], [14, 1819, 186, 146], [592, 2339, 214, 84]],
      media: [14, 2211, 566, 212],
    },
    title: "Gigaflow: Pipeline-Aware Sub-Traversal Caching for Modern SmartNICs",
    authors: "Annus Zulfiqar, Ali Imran, Venkat Kunaparaju, Ben Pfaff, Gianni Antichi, Muhammad Shahbaz",
    keywords: ["Sub-traversal caching", "Pipeline-aware locality", "SmartNIC cache", "Longest traversal matching", "Traversal partitioning", "Cross-product rule space", "Rule space coverage", "Multi-table hardware cache"],
    image: { src: "/images/gigaflow.png", width: 1994, height: 2047 },
    links: [
      { label: "Paper", href: "https://dl.acm.org/doi/10.1145/3676641.3716000" },
      { label: "Code", href: "https://github.com/gigaflow-vswitch" },
      { label: "Talk-20min", href: "https://www.youtube.com/watch?v=tewxcn6uBHY" },
      { label: "Talk-40min", href: "https://www.youtube.com/watch?v=59BQcbSxgRo" },
      { label: "Extended Abstract", href: `${papers}/gigaflow-poster-nsdi2025.pdf` },
      { label: "Poster", href: `${papers}/gigaflow-nsdi-poster.pdf` },
    ],
    media: [
      { label: "P4.org", href: "https://p4.org/gigaflow-modern-smartnics/" },
      { label: "UMich CSE", href: "https://cse.engin.umich.edu/stories/streamlining-cloud-traffic-with-a-gigaflow-cache" },
      { label: "Dangling Pointers", href: "https://danglingpointers.substack.com/p/gigaflow-pipeline-vswitch-smartnic" },
      { label: "TechXplore", href: "https://techxplore.com/news/2025-04-gigaflow-cache-cloud-traffic-higher.html" },
      { label: "Knowridge", href: "https://knowridge.com/2025/04/scientists-boost-cloud-speed-with-new-gigaflow-memory-system/" },
    ],
  },
  {
    area: "cloud",
    venue: "Hot Chips 2024",
    year: 2024,
    layout: { row: 350, paper: [212, 2467, 718, 192], links: [[14, 2671, 452, 90], [478, 2671, 452, 90]] },
    title: "A Smart Cache for a SmartNIC! – Scaling End-host Networking to 400Gbps & Beyond",
    authors: "Annus Zulfiqar, Ali Imran, Venkat Kunaparaju, Ben Pfaff, Gianni Antichi, and Muhammad Shahbaz",
    keywords: ["SmartNIC cache", "Multi-table hardware cache"],
    image: { src: "/images/hotchips.png", width: 1687, height: 732 },
    links: [
      { label: "Poster", href: "https://ieeexplore.ieee.org/abstract/document/10664881" },
      { label: "Extended Abstract", href: `${papers}/gigaflow-hotchips.pdf` },
    ],
  },
  {
    area: "cloud",
    venue: "SIGCOMM CCR 2023",
    year: 2023,
    layout: { paper: [212, 2805, 308, 305], links: [[14, 3009, 186, 101]] },
    title: "The Slow Path Needs An Accelerator Too!",
    authors: "Annus Zulfiqar, Ben Pfaff, William Tu, Gianni Antichi, Muhammad Shahbaz",
    keywords: ["Slow path acceleration", "Domain-specific architectures", "Match-compute abstraction"],
    image: { src: "/images/slowpath.png", width: 2000, height: 1174 },
    links: [{ label: "Paper", href: "https://dl.acm.org/doi/abs/10.1145/3594255.3594259" }],
  },
  {
    area: "ml-for-systems",
    venue: "ASPLOS 2023",
    year: 2023,
    layout: { paper: [564, 2805, 366, 407], links: [[14, 3154, 263, 154], [289, 3154, 263, 154]], award: [564, 3224, 366, 84] },
    title: "Homunculus: Auto-Generating Efficient Data-Plane ML Pipelines for Datacenter Networks",
    authors: "Tushar Swamy, Annus Zulfiqar, Luigi Nardi, Muhammad Shahbaz, Kunle Olukotun",
    award: "Distinguished Artifact Award",
    keywords: ["Data-plane ML pipelines", "Per-packet ML", "ML compilers", "Alchemy DSL", "Constraint-aware model search", "Design-space exploration"],
    image: { src: "/images/homunculus.png", width: 2000, height: 1443 },
    links: [
      { label: "Paper", href: "https://dl.acm.org/doi/10.1145/3582016.3582022" },
      { label: "Code", href: "https://gitlab.com/dataplane-ai/homunculus/artifact-asplos23" },
    ],
  },
];

// Every keyword in the animation, with the research areas it belongs to: the overall
// themes first, then each paper's own terms.
export type Keyword = { text: string; areas: Area[] };

const themes: Keyword[] = [
  { text: "Cloud Networking", areas: ["cloud"] },
  { text: "ML for Systems", areas: ["ml-for-systems"] },
  { text: "Systems for ML", areas: ["systems-for-ml"] },
  { text: "Hardware-Software Co-Design", areas: ["cloud", "ml-for-systems", "systems-for-ml"] },
];

export const keywords: Keyword[] = [
  ...themes,
  ...[...new Set(publications.flatMap((p) => p.keywords))].map((text) => ({
    text,
    areas: [...new Set(publications.filter((p) => p.keywords.includes(text)).map((p) => p.area))],
  })),
];
