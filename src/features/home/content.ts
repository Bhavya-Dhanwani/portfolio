export const SITE = { name: 'Bhavya Dhanwani', first: 'Bhavya', last: 'Dhanwani' };

export const TAGLINE = 'Building stuff that matters';

/** Me blindfolded, looking up, cut out on transparent; edited from my own photo. */
export const PORTRAIT = '/me/portrait-wide.webp';

export const GITHUB = 'https://github.com/Bhavya-Dhanwani';

export interface Project {
  name: string;
  /** one line, from the repo's own README */
  what: string;
  /** a paragraph for its own page */
  story?: string;
  /** what is in it, each "Title: a sentence" */
  points?: string[];
  stack: string[];
  /** the public repo */
  href: string;
  /** the deployed site, when there is one */
  live?: string;
  /** one 16:10 screenshot of the product itself */
  image: string;
  /** a silent looping film about it, playing behind its own page (the ones here are made in films/) */
  video?: string;
}

/** The end of its page's address: "Sasta Docker" is /work/sasta-docker. */
export const slugOf = (name: string) =>
  name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The ones worth showing, strongest first. Only the starting point: the saved ones live in the database (store.ts). */
export const PROJECTS: Project[] = [
  {
    name: 'Sasta Docker',
    what: 'Docker, rebuilt in Rust. Same commands, one small binary, no daemon.',
    story:
      "Docker, taken apart and put back together in Rust. Real Linux containers, a desktop app, Compose and an Engine API that Docker's own tools can talk to, all in one small static binary.",
    points: [
      "The same commands: run, ps, build, exec and logs take Docker's options and print what Docker prints.",
      'Light: 612 MB of memory at rest where Docker Desktop took 2,736 MB, measured on my own PC.',
      'A desktop app: Pull images, run containers, update and uninstall without opening a terminal.',
      'Compose too: Profiles, secrets, healthchecks and several files at once, from the YAML you already have.',
      'Every machine: Linux directly, Windows through WSL2, macOS through a small VM that stops when you quit the app.',
    ],
    stack: ['Rust', 'Linux cgroups', 'Engine API'],
    href: `${GITHUB}/DOCKER`,
    image: '/work/sasta-docker.webp',
    video: '/work/sasta-docker.mp4',
  },
  {
    name: 'Hateable',
    what: 'Describe an app, watch AI agents build it, ship it with one click.',
    story:
      'You pick a stack and say what you want. A team of AI agents plans it, splits the work, writes the code and checks the result in a real browser while you watch it reload live.',
    points: [
      'A team, not one bot: One agent plans, others write and review, and the result is opened in a real browser before you see it.',
      'A pod per project: Every project runs in its own sandbox on Kubernetes, with a file server, a terminal and live logs.',
      'One click to ship: A deployed app sleeps after 15 idle minutes and wakes up for the next visitor.',
      'Your hands too: A full code editor, a real terminal and a push to GitHub whenever you want to take over.',
      'Room for a team: Shared workspaces with roles, email invites and one AI allowance for everyone.',
    ],
    stack: ['React', 'Node', 'Kubernetes', 'Redis'],
    href: `${GITHUB}/hateable`,
    image: '/work/hateable.webp',
    video: '/work/hateable.mp4',
  },
  {
    name: 'Katitor',
    what: 'Browser-first AI video editor that turns long videos into shorts.',
    story:
      'Long video in, vertical shorts out. The heavy work, from transcribing to rendering, happens inside your own browser instead of on a server you pay for.',
    points: [
      'It finds the moments: AI reads the transcript and scores the clips worth cutting, with a title and a description for each.',
      'Subtitles on your machine: Whisper runs in the browser and times the captions to the millisecond.',
      'Voices without a bill: Kokoro turns text into speech locally, in over 14 languages.',
      'Always in frame: Faces are tracked, so a wide video stays centred when it is cropped to 9:16.',
      'Rendered in the tab: FFmpeg, compiled to WebAssembly, exports the final video right there.',
    ],
    stack: ['React', 'Whisper', 'Kokoro TTS'],
    href: `${GITHUB}/nyc3`,
    live: 'https://nyc3.onrender.com',
    image: '/work/katitor.webp',
    video: '/work/katitor.mp4',
  },
  {
    name: 'Knowhere',
    what: 'Cohort-based LMS: courses, auto-graded code, encrypted video, community.',
    story:
      'A whole classroom online: courses that open on a schedule, code that is graded as you submit it, video that cannot simply be downloaded, and a community with voice rooms for every course.',
    points: [
      'Code, judged safely: Python, C++ and Java run in a fresh sandbox for every single test, with no network.',
      "Encrypted video: Each video has its own key, and a viewer watermark drifts over the player.",
      'A community per course: Channels, threads, reactions, file sharing and voice rooms.',
      'A coach that noticed: It knows what you skipped or rewatched, and helps you practise exactly that.',
      'Your own clock: Join late and your deadlines move with you.',
    ],
    stack: ['React', 'Microservices', 'HLS'],
    href: `${GITHUB}/knowhere`,
    live: 'https://knowhere.codedemons.in',
    image: '/work/knowhere.webp',
    video: '/work/knowhere.mp4',
  },
  {
    name: 'Duevora',
    what: 'One platform to run a business: inventory, sales, staff, treasury.',
    story:
      'One place to run the whole business instead of juggling a tool for each part of it, from the first quotation to the balance sheet.',
    points: [
      'Sales, start to finish: A quotation becomes an order, then an invoice, then a payment.',
      'Stock and suppliers: Products, vendors, purchase orders and receipts in one place.',
      'Money in view: Banking, income, expenses and cash, reconciled.',
      'Reports that are ready: Trial balance, profit and loss, balance sheet and cash flow.',
      'Nothing lost: Every change lands in an audit log.',
    ],
    stack: ['React', 'Express', 'MongoDB'],
    href: `${GITHUB}/duevora`,
    live: 'https://duevora.onrender.com',
    image: '/work/duevora.webp',
    video: '/work/duevora.mp4',
  },
];

/** What I work with, in the order it is learnt: each group, and each list, from the basics up. */
export const SKILLS: { group: string; items: string[] }[] = [
  { group: 'Languages', items: ['HTML5', 'CSS', 'JavaScript', 'TypeScript', 'PHP', 'Python', 'C / C++'] },
  { group: 'Frontend', items: ['Tailwind CSS', 'React', 'Next.js', 'GSAP', 'Three.js'] },
  {
    group: 'Backend',
    items: ['Node.js', 'Express', 'JWT / OAuth', 'GraphQL', 'gRPC', 'Microservices', 'Event-Driven', 'RabbitMQ', 'Kafka'],
  },
  { group: 'Databases', items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Redis'] },
  {
    group: 'Cloud & DevOps',
    items: ['Git', 'Linux', 'Nginx', 'Docker', 'Kubernetes', 'CI/CD', 'AWS', 'EC2', 'S3', 'Lambda', 'EKS'],
  },
  {
    group: 'System Design',
    items: ['HLD / LLD', 'Scalability', 'Load Balancing', 'Caching', 'Sharding', 'Message Queues', 'Distributed Systems'],
  },
  {
    group: 'AI',
    items: ['LLMs', 'Embeddings', 'Vector DBs', 'RAG', 'LangChain', 'LangGraph', 'AI Agents'],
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

export interface Stop {
  /** the year, or what I was there */
  when: string;
  title: string;
  text: string;
}

/** What I have done so far, oldest first; the line in the Experience section runs through them all. */
export const EXPERIENCE: Stop[] = [
  {
    when: '2023',
    title: 'First line of code',
    text: 'A calculator in JavaScript, then a Jarvis of my own.',
  },
  {
    when: 'Student',
    title: 'Sheryians Coding School',
    text: 'Where I learnt to build things properly.',
  },
  {
    when: 'Cofounder',
    title: 'codedemons',
    text: 'A two person studio for websites, web apps, 3D and motion.',
  },
  {
    when: '25+ hackathons',
    title: '5 times hackathon winner',
    text: 'More than 25 entered, five of them won.',
  },
  {
    when: 'Now',
    title: 'Mentor at Sheryians Coding School',
    text: 'Back where I was a student, now on the teaching side.',
  },
];

/** Over the reels. */
export const CREATOR = {
  lines: ['Learn it.', 'Build it.', 'Teach it.'],
  text: 'I make videos that teach system design in simple words.',
};

export interface Reel {
  /** https://www.instagram.com/reel/.../ */
  href: string;
  title: string;
  text: string;
  /** a few silent seconds of it, shown on hover */
  preview?: string;
}

/** My reels. The starting point, like PROJECTS. */
export const REELS: Reel[] = [
  { href: 'https://www.instagram.com/reel/DgxS2p7tX1q/', title: 'Elevators', text: 'SCAN, state machines, dispatching' },
  { href: 'https://www.instagram.com/reel/Dgzu70DhgR9/', title: 'URL shortener', text: 'Base62, caching, 301 vs 302' },
  { href: 'https://www.instagram.com/reel/Dg2Tsn0BnWs/', title: 'Ticket booking', text: 'Transactions, locking, Redis holds' },
];

export interface Social {
  /** which logo it wears (socialsScene.ts) */
  name: string;
  handle: string;
  href: string;
}

/** What the admin page can change. */
export interface Content {
  projects: Project[];
  reels: Reel[];
  socials: Social[];
}

/** Where to find me. The starting point, like PROJECTS. */
export const SOCIALS: Social[] = [
  { name: 'GitHub', handle: '@Bhavya-Dhanwani', href: GITHUB },
  { name: 'LinkedIn', handle: '/in/bhavya-dhanwani', href: 'https://www.linkedin.com/in/bhavya-dhanwani' },
  { name: 'X', handle: '@BhavyaDhanwani', href: 'https://x.com/BhavyaDhanwani' },
  { name: 'Instagram', handle: '@bhavya_dhanwani__', href: 'https://www.instagram.com/bhavya_dhanwani__/' },
];
