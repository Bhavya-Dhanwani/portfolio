export const SITE = { name: 'Bhavya Dhanwani', first: 'Bhavya', last: 'Dhanwani' };

export const TAGLINE = 'Building stuff that matters';

/** Me blindfolded, looking up, cut out on transparent; edited from my own photo. */
export const PORTRAIT = '/me/portrait-wide.webp';

export const GITHUB = 'https://github.com/Bhavya-Dhanwani';

export interface Project {
  name: string;
  /** one line, from the repo's own README */
  what: string;
  stack: string[];
  /** the public repo */
  href: string;
  /** the deployed site, when there is one */
  live?: string;
  /** one 16:10 screenshot of the product itself */
  image: string;
}

/** The ones worth showing, strongest first. Only the starting point: the saved ones live in the database (store.ts). */
export const PROJECTS: Project[] = [
  {
    name: 'Sasta Docker',
    what: 'Docker, rebuilt in Rust. Same commands, one small binary, no daemon.',
    stack: ['Rust', 'Linux cgroups', 'Engine API'],
    href: `${GITHUB}/DOCKER`,
    image: '/work/sasta-docker.webp',
  },
  {
    name: 'Hateable',
    what: 'Describe an app, watch AI agents build it, ship it with one click.',
    stack: ['React', 'Node', 'Kubernetes', 'Redis'],
    href: `${GITHUB}/hateable`,
    image: '/work/hateable.webp',
  },
  {
    name: 'Katitor',
    what: 'Browser-first AI video editor that turns long videos into shorts.',
    stack: ['React', 'Whisper', 'Kokoro TTS'],
    href: `${GITHUB}/nyc3`,
    live: 'https://nyc3.onrender.com',
    image: '/work/katitor.webp',
  },
  {
    name: 'Knowhere',
    what: 'Cohort-based LMS: courses, auto-graded code, encrypted video, community.',
    stack: ['React', 'Microservices', 'HLS'],
    href: `${GITHUB}/knowhere`,
    live: 'https://knowhere.codedemons.in',
    image: '/work/knowhere.webp',
  },
  {
    name: 'Duevora',
    what: 'One platform to run a business: inventory, sales, staff, treasury.',
    stack: ['React', 'Express', 'MongoDB'],
    href: `${GITHUB}/duevora`,
    live: 'https://duevora.onrender.com',
    image: '/work/duevora.webp',
  },
];

/** What I work with, grouped as on bhavyadhanwani.dev. */
export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['JavaScript', 'TypeScript', 'Python', 'C / C++', 'PHP'] },
  { group: 'Frontend', items: ['React', 'Next.js', 'HTML5', 'CSS', 'Tailwind CSS', 'GSAP', 'Three.js'] },
  {
    group: 'Backend',
    items: ['Node.js', 'Express', 'GraphQL', 'gRPC', 'Microservices', 'Kafka', 'RabbitMQ', 'Event-Driven', 'JWT / OAuth'],
  },
  {
    group: 'AI',
    items: ['LLMs', 'LangChain', 'LangGraph', 'RAG', 'AI Agents', 'Vector DBs', 'Embeddings'],
  },
  { group: 'Databases', items: ['MongoDB', 'MySQL', 'PostgreSQL', 'Redis'] },
  {
    group: 'Cloud & DevOps',
    items: ['AWS', 'EC2', 'EKS', 'S3', 'Lambda', 'Docker', 'Kubernetes', 'CI/CD', 'Nginx', 'Linux', 'Git'],
  },
  {
    group: 'System Design',
    items: ['HLD / LLD', 'Scalability', 'Load Balancing', 'Caching', 'Distributed Systems', 'Sharding', 'Message Queues'],
  },
  { group: 'Hardware', items: ['Arduino'] },
];

/** My birthday, 27 April 2008: the About section works my age out from it. */
export const BIRTHDAY = new Date(2008, 3, 27);

/** Whole years since BIRTHDAY, as of `now`. */
export function ageOn(now: Date) {
  const had = now.getMonth() > 3 || (now.getMonth() === 3 && now.getDate() >= 27);
  return now.getFullYear() - BIRTHDAY.getFullYear() - (had ? 0 : 1);
}

/** Who I am, in my own words from bhavyadhanwani.dev. "{age}" becomes my age. */
export const ABOUT = {
  /** one headline, split either side of me */
  line: ['Caffeine', 'to code.'],
  body: [
    'An {age} year old surviving from day 0, when I was born on this planet named Earth.',
    "With some high dreams, 'cause my name itself says Big Money.",
  ],
  /** me walking in with a coffee, cut out on transparent */
  image: '/me/about.webp',
  ink: '/me/about-ink.webp', // the same photo traced in ink, line for line
};

export interface Social {
  /** which logo it wears (socialsScene.ts) */
  name: string;
  handle: string;
  href: string;
}

/** What the admin page can change. */
export interface Content {
  projects: Project[];
  socials: Social[];
}

/** Where to find me. The starting point, like PROJECTS. */
export const SOCIALS: Social[] = [
  { name: 'GitHub', handle: '@Bhavya-Dhanwani', href: GITHUB },
  { name: 'LinkedIn', handle: '/in/bhavya-dhanwani', href: 'https://www.linkedin.com/in/bhavya-dhanwani' },
  { name: 'X', handle: '@BhavyaDhanwani', href: 'https://x.com/BhavyaDhanwani' },
  { name: 'Instagram', handle: '@bhavya_dhanwani__', href: 'https://www.instagram.com/bhavya_dhanwani__/' },
];
