export type PortfolioProject = {
  id?: string;
  slug: string;
  title: string;
  category: string;
  summary: string;
  details: string[];
  stack: string[];
  cover_url?: string | null;
  live_url?: string | null;
  github_url?: string | null;
  featured?: boolean;
  published?: boolean;
  sort_order?: number;
};

export type SiteSettings = {
  displayName: string;
  heroLine: string;
  heroIntro: string;
  availability: string;
  email: string;
};

export const fallbackSettings: SiteSettings = {
  displayName: "Sazzad Hossain",
  heroLine: "Frontend developer · Dhaka, Bangladesh",
  heroIntro: "I build thoughtful interfaces — and bring ideas to life.",
  availability: "Open to frontend opportunities",
  email: "sazzadador@gmail.com",
};

export const fallbackProjects: PortfolioProject[] = [
  {
    slug: "edu-collab",
    title: "Edu Collab",
    category: "Learning platform",
    summary: "A shared study space that brings students and tutors together.",
    details: [
      "Connects students with tutors for personalized study sessions, course registration, and note management.",
      "Collaborative workspace supports synchronous editing, shared notes, and task tracking.",
      "Includes secure payments, JWT-based authentication, and topic-based discussion forums.",
    ],
    stack: ["React", "Node.js", "MongoDB", "Express", "Firebase Auth", "Tailwind CSS"],
    featured: true,
    sort_order: 1,
  },
  {
    slug: "car-rental",
    title: "Car Rental",
    category: "Booking experience",
    summary: "A rental platform for finding, booking, and managing cars.",
    details: [
      "Search, sort, and filter available cars with date-aware browsing.",
      "Separate dashboards support customer bookings and car management.",
      "Charts, alerts, and small motion details help make the interface easier to use.",
    ],
    stack: ["React", "Tailwind CSS", "MongoDB", "Express", "Firebase Auth", "date-fns", "Chart.js", "SweetAlert2", "AOS"],
    featured: true,
    sort_order: 2,
  },
  {
    slug: "chill-gamer",
    title: "Chill Gamer",
    category: "Game review platform",
    summary: "A place to discover, write, and filter game reviews.",
    details: [
      "Review pages bring ratings, descriptions, and game details together.",
      "Visitors can explore and filter reviews around their interests.",
      "The responsive interface is built to stay clear across screen sizes.",
    ],
    stack: ["Tailwind CSS", "Responsive UI"],
    featured: true,
    sort_order: 3,
  },
];

export const stackLayers = [
  { name: "Languages", note: "What I write", tags: ["JavaScript", "HTML5", "CSS3"] },
  { name: "Interface", note: "What people touch", tags: ["React.js", "Tailwind CSS", "React Router"] },
  { name: "API", note: "What connects", tags: ["Node.js", "Express.js", "JWT"] },
  { name: "Data", note: "What remembers", tags: ["MongoDB", "Firebase", "JWT"] },
  { name: "Workflow", note: "How I work", tags: ["Git", "Problem solving", "Collaboration", "Adaptability", "Attention to detail", "Time management"] },
  { name: "Ship", note: "What gets it live", tags: ["Responsive UI", "Performance focus", "Product flows"] },
];

export const projectProofs = [
  { number: "01", title: "Study together", project: "Edu Collab", text: "Synchronous editing and task tracking bring shared study work into one space." },
  { number: "02", title: "Find a ride", project: "Car Rental", text: "Search, filters, booking, and owner tools form one rental flow." },
  { number: "03", title: "Write a review", project: "Chill Gamer", text: "Game pages combine ratings, details, and community-written reviews." },
];
