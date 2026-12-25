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
  // `row` sets the figure beside the title.
  layout: { row?: boolean; paper: Cell; links: Cell[]; award?: Cell; media?: Cell };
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
  { year: 2027, cell: [14, 14, 154, 192] },
  { year: 2026, cell: [14, 454, 154, 236] },
  { year: 2025, cell: [14, 1105, 154, 160] },
  { year: 2023, cell: [14, 2147, 154, 160] },
];

export const publications: Publication[] = [
  {
    area: "cloud",
    venue: "NSDI 2027",
    toAppear: true,
    year: 2027,
    layout: { paper: [212, 14, 368, 396], links: [[14, 250, 186, 160]] },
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
    layout: { paper: [624, 14, 306, 396], links: [] },
    title: "Direxis: A Domain-Specific RDMA NIC Architecture for Distributed ML",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, and Muhammad Shahbaz",
    keywords: ["Domain-specific RDMA NIC", "Bounded-loss communication", "Bounded completion", "Best-effort out-of-order delivery", "Self-describing packets", "WQE sequencing", "Stride-based packetization", "Adaptive timeouts", "Per-QP state reduction"],
    image: { src: "/images/direxis.png", width: 1800, height: 1814 },
    links: [],
  },
  {
    area: "cloud",
    venue: "PhD Dissertation",
    year: 2026,
    layout: { row: true, paper: [212, 454, 566, 236], links: [[790, 454, 140, 158], [790, 624, 140, 158]] },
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
    layout: { paper: [180, 734, 566, 327], links: [[14, 734, 154, 157], [14, 903, 154, 158], [758, 826, 172, 111], [758, 949, 172, 112]] },
    title: "SpliDT: Partitioned Decision Trees for Scalable Stateful Inference at Line Rate",
    authors: "Murayyiam Parvez*, Annus Zulfiqar*, Roman Beltiukov, Shir Landau-Feibish, Walter Willinger, Arpit Gupta, Muhammad Shahbaz",
    note: "(*co-primary author)",
    keywords: ["Partitioned decision trees", "Partitioned inference", "Window-based feature collection", "In-band control channel", "Range marking", "Line-rate inference", "Bayesian design search"],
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
    venue: "arXiv 2025",
    year: 2025,
    layout: { paper: [624, 1105, 306, 276], links: [[624, 1393, 104, 92]] },
    title: "OptiNIC: A Resilient and Tail-Optimal RDMA NIC for Distributed ML Workloads",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, Muhammad Shahbaz",
    keywords: ["Tail-optimal RDMA", "Best-effort RDMA transport", "Bounded completion", "Adaptive timeouts", "Self-describing packets", "Out-of-order delivery", "Loss recovery in the ML pipeline", "NIC state reduction", "NIC fault resilience"],
    image: { src: "/images/optinic.png", width: 1914, height: 865 },
    links: [{ label: "Paper", href: "https://arxiv.org/abs/2512.22743" }],
  },
  {
    area: "systems-for-ml",
    venue: "IEEE CAL 2025",
    year: 2025,
    layout: { paper: [624, 1529, 306, 240], links: [[624, 1781, 150, 92]], award: [772, 1425, 158, 92] },
    title: "Reimagining RDMA Through the Lens of ML",
    authors: "Ertza Warraich, Ali Imran, Annus Zulfiqar, Shay Vargaftik, Sonia Fahmy, and Muhammad Shahbaz",
    award: "Broadcom Research Award",
    keywords: ["ML-centric RDMA transport", "Loss-tolerant ML", "Best-effort delivery", "Data prioritization", "Software-managed timeouts", "QP scalability", "NIC fault resilience"],
    image: { src: "/images/ieee-cal.png", width: 1503, height: 715 },
    links: [{ label: "Paper", href: "https://www.computer.org/csdl/journal/ca/5555/01/11214426/2b1fldkBhXW" }],
  },
  {
    area: "cloud",
    venue: "SIGCOMM 2025 Poster",
    year: 2025,
    layout: { paper: [212, 1105, 368, 317], links: [[14, 1309, 186, 106], [14, 1427, 186, 107]] },
    title: "Kairo: Incremental View Maintenance for Scalable Virtual Switch Caching",
    authors: "Annus Zulfiqar, Ben Pfaff, Gianni Antichi, Muhammad Shahbaz",
    keywords: ["Incremental view maintenance", "DBSP", "vSwitch cache maintenance", "Traversals as relational queries", "Materialized views", "Top-down cache updates", "Time-to-eviction", "Per-traversal updates"],
    image: { src: "/images/kairo.png", width: 2000, height: 1000 },
    links: [
      { label: "Extended Abstract", href: "https://dl.acm.org/doi/10.1145/3744969.3748406" },
      { label: "Poster", href: `${papers}/sigcomm-2025-kairo-poster.pdf` },
    ],
  },
  {
    area: "cloud",
    venue: "ASPLOS 2025",
    year: 2025,
    layout: {
      paper: [244, 1466, 336, 439],
      links: [[14, 1776, 218, 129], [818, 1813, 112, 92], [14, 1578, 218, 186], [14, 1917, 218, 186], [820, 1917, 110, 87], [820, 2016, 110, 87]],
      media: [244, 1917, 564, 186],
    },
    title: "Gigaflow: Pipeline-Aware Sub-Traversal Caching for Modern SmartNICs",
    authors: "Annus Zulfiqar, Ali Imran, Venkat Kunaparaju, Ben Pfaff, Gianni Antichi, Muhammad Shahbaz",
    keywords: ["Sub-traversal caching", "Pipeline-aware locality", "SmartNIC cache", "Longest traversal matching", "Traversal partitioning", "Disjoint header matching", "Cross-product rule space", "Rule-space coverage", "Multi-table hardware cache"],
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
    venue: "SIGCOMM CCR 2023",
    year: 2023,
    layout: { paper: [212, 2147, 308, 300], links: [[14, 2351, 186, 96]] },
    title: "The Slow Path Needs An Accelerator Too!",
    authors: "Annus Zulfiqar, Ben Pfaff, William Tu, Gianni Antichi, Muhammad Shahbaz",
    keywords: ["Slow-path accelerator", "Domain-specific architectures", "Match-compute abstraction"],
    image: { src: "/images/slowpath.png", width: 2000, height: 1174 },
    links: [{ label: "Paper", href: "https://dl.acm.org/doi/abs/10.1145/3594255.3594259" }],
  },
  {
    area: "ml-for-systems",
    venue: "ASPLOS 2023",
    year: 2023,
    layout: { paper: [564, 2147, 366, 378], links: [[14, 2491, 263, 130], [289, 2491, 263, 130]], award: [564, 2537, 366, 84] },
    title: "Homunculus: Auto-Generating Efficient Data-Plane ML Pipelines for Datacenter Networks",
    authors: "Tushar Swamy, Annus Zulfiqar, Luigi Nardi, Muhammad Shahbaz, Kunle Olukotun",
    award: "Distinguished Artifact Award",
    keywords: ["Data-plane ML pipelines", "Per-packet ML", "ML compilers", "Alchemy DSL", "Constraint-aware model search", "Design-space exploration", "Model fusion"],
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
