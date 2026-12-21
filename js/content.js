/*
 * All site content lives here. Nothing else needs editing to change text.
 *
 * Section blocks, rendered top to bottom on the monitor:
 *   { p: 'text' }                 paragraph            add  dim: true  for secondary text
 *   { h: 'text' }                 sub-heading
 *   { dl: [[label, value], …] }   label : value rows
 *   { list: [[left, right, href?], …] }   two-column rows, optional link
 *   { steps: [[icon, title, text], …] }   a numbered flow, left to right
 *   { cards: [[icon, title, text], …] }   one panel each, icon on the left
 *   { pictures: [[picture, title, text], …] }  the Interests folder; pictures are drawn in js/os/pictures.js
 *   { tasks: [[name, 'Running' or 'Shipped', text, project slug], …] }  the Now window
 *   { stack: [[area, items], …], groups: [[group, icon, [area, …]], …] }  the Skills window; every area belongs to one group
 *   { projects: true }            the project folder list
 *   { download: 'cv' }            CV download button (uses PROFILE.cv)
 * guide: what Floppy, the on-screen tour guide, says about the section.
 * desk: the section's icon on the KS/OS desktop: pixel icon name (js/os/icons.js), label, and its 8.3 file name in the terminal.
 * Most sections have a window of their own in js/os/views.js. The others use view: { title, w }.
 * A value of null renders as "to be added".
 *
 * After editing, run `node scripts/build-agent-files.mjs` to refresh llms.txt, llms-full.txt and sitemap.xml.
 * Run it after changing any js or css file too: it updates the version numbers in index.html.
 */

export const PROFILE = {
  name: 'Kalin Stoev',
  role: 'Head of Engineering',
  city: 'Balchik, Bulgaria',
  github: 'https://github.com/ddxkalin',
  linkedin: 'https://www.linkedin.com/in/kalinstoev9316/',
  devto: 'https://dev.to/ddxkalin',
  email: 'kstoev9316@gmail.com',
  phone: '+359 882 289 991',
  cv: 'media/Kalin_Stoev_CV.pdf',              // replace the file, then run the build script: it redraws the preview
  cvPreview: 'media/Kalin_Stoev_CV.webp',
};

// Floppy, the on-screen tour guide: what it says outside the sections.
export const GUIDE = {
  menu: 'Hi, I\'m Floppy! Each item on this menu opens one part of Kalin’s story. Want me to walk you through them one by one?',
  boot: 'Booting up. Give me a second…',
  project: 'This is one project from the Projects folder. Back and Forward flip through the others; × goes back to the folder.',
  desktop: 'Welcome to KS/OS! Each icon is a chapter of Kalin’s story: click one to open it. Looking for something? Press / to search.',
};

// KS/OS, the desktop that loads after the BIOS: the extras that are not sections.
export const DESKTOP = {
  trash: [
    ['node_modules\\', '1,204,331 files'],
    ['TODO_final_v2_REAL.txt', '3 KB'],
    ['jquery.plugin.min.js', 'from 2009'],
    ['my-first-website.html', '14 marquees'],
    ['password.txt', 'hunter2'],
  ],
  trashEmpty: 'Cannot delete node_modules: it is being used by another program.',
  homepage: {
    title: 'Welcome to Kalin’s Homepage!',
    marquee: '*** Thanks for stopping by! *** Best viewed at 800 × 600 in 256 colours *** Sign my guestbook before you leave! ***',
    guestbook: 'Leave your name and one line. It goes straight to my inbox, and I read every entry.',
    // the webring: [name, address, one line]. Add or swap sites freely.
    ring: { name: 'The Balchik Ring', about: 'Sites I build or help run.', sites: [
      ['xHeal', 'https://xheal.ai', 'the AI workspace for health practices'],
      ['ApplauseLab', 'https://applauselab.ai', 'AI workflows with people in control'],
      ['Show-Off', 'https://showoff.applauselab.ai', 'app tours for React Native'],
    ] },
  },
};

// slug = the address (#/slug). Sections live only on the monitor; the PC parts have their own list, HARDWARE.
export const SECTIONS = [
  {
    slug: 'about', title: 'About',
    desk: { icon: 'computer', label: 'About', file: 'ABOUT.TXT' },
    guide: 'The short version: who Kalin is, where he works from and what he is building.',
    heading: 'Who is running this machine',
    blocks: [
      { p: 'This machine is run by Kalin Stoev: start-up mind, founder ambition, too much coffee. Its main job is to find work people repeat every day and turn it into one-click automations that AI runs and humans approve. Uptime since the first start-up.' },
      { dl: [['Role', PROFILE.role], ['Base', PROFILE.city]] },
      { h: 'Building now' },
      { cards: [
        ['heart', 'xHeal', 'An AI workspace for health practices'],
        ['gear', 'ApplauseLab', 'Supervised AI workflows for businesses'],
        ['terminal', 'Hamal', 'Agentic developer tooling'],
      ] },
    ],
  },
  {
    slug: 'now', title: 'Now',
    desk: { icon: 'notepad', label: 'Now', file: 'NOW.TXT' },
    guide: 'What he is working on right now: xHeal, ApplauseLab and the latest products he has shipped.',
    heading: 'What I am working on now',
    blocks: [
      { tasks: [
        ['xHeal', 'Running', 'An AI workspace for health practices, connected to the app their clients use. The team sees what changed since the last visit, and clients choose what they share. Provider Workspace runs on the web; the client app is on the App Store and Google Play.', 'xheal'],
        ['ApplauseLab', 'Running', 'Supervised AI operations for growing companies. I lead the engineering of Atelier, the operating system behind our work, plus AgentPacks, integrations, evaluation and security. I also advise client businesses on adopting AI, from the first workshop to a workflow running in production.', 'applauselab'],
        ['Show-Off', 'Shipped', 'App tours for React Native and Expo.', 'show-off'],
        ['worktreeTrim', 'Shipped', 'Git worktree resource monitor.', 'worktreetrim'],
      ] },
      { dl: [['Focus', 'Agentic AI, system architecture']] },
    ],
  },
  {
    slug: 'projects', title: 'Projects',
    desk: { icon: 'folder', label: 'Projects', file: 'PROJECTS' },
    guide: 'Every project lives in this folder. Open a folder to see the product, what Kalin built and the stack behind it.',
    heading: 'C:\\PROJECTS> dir',
    blocks: [
      { projects: true },
      { p: 'Open a folder to see the product on this monitor.', dim: true },
    ],
  },
  {
    slug: 'skills', title: 'Skills',
    desk: { icon: 'ram', label: 'Skills', file: 'SKILLS.TXT' },
    guide: 'The tools he works with, by area: agents, models, back end, front end, cloud and leadership.',
    heading: 'What I work with',
    blocks: [
      { stack: [
        ['Agents', 'Agentic AI, Hermes agents, harness building, MCP servers, LangGraph, LangChain, Flowise'],
        ['Agent protocols', 'Model Context Protocol (MCP): building servers and connecting tools and data to agents · Agent-to-Agent (A2A): agents that discover each other and hand work over'],
        ['Harnesses & AI coding', 'Durable agent runs, agent memory, context budgets and compaction, Claude Code, OpenCode, context engineering (AGENTS.md, CONTEXT.md), spec-driven development'],
        ['Models I work with', 'APIs: Anthropic, OpenAI, Amazon Bedrock · Open-weight SLMs and LLMs: GLM, Kimi, DeepSeek, Mistral, HY4'],
        ['Model engineering', 'Multi-model inference with routing, model evaluation, fine-tuning with MLX, LLM cost management'],
        ['Retrieval & documents', 'RAG patterns, vector databases, OCR, structured LLM extraction from PDFs and photos'],
        ['Back end', 'Microservices, Python, FastAPI, Pydantic, Temporal workflows, Bun, ASP.NET Core, C#, Go, Redis (caching and sessions)'],
        ['TypeScript', 'TypeScript, Effect, React, TanStack (Query, Router, Table, Virtual), Zustand, Angular, DevExpress, terminal UIs (TUIs), Remotion (programmatic video in React)'],
        ['Vercel stack', 'Vercel (hosting and deployments), Vercel AI SDK, UI SDK (agent-ready UI behaviors), json-render (generative UI from JSON specs)'],
        ['Mobile', 'iOS and Android apps with React Native; author of react-native-apple-sleep-chart on npm'],
        ['Testing', 'Jest, Playwright, pytest'],
        ['Security & compliance', 'OAuth 2.0, OpenID Connect, JWT, Google sign-in, HIPAA- and GDPR-aware health data'],
        ['Data & workflows', 'PostgreSQL, SQL Server, Temporal, RabbitMQ, Kafka, Apache Flink, MinIO, Quix Streams, data quality and validation, Stripe billing and subscriptions'],
        ['Observability', 'Grafana, Prometheus, SigNoz, Sentry'],
        ['Cloud & platforms', 'AWS, Terraform, Docker and Docker Compose, Kubernetes (canary releases, AWS ALB ingress), CI/CD, GitOps, ServiceNow, ITSM'],
        ['Leadership', 'Led engineering teams successfully twice; supervised and mentored an intern at ApplauseLab for five months'],
        ['Practice', 'System architecture, Mermaid diagrams, Agile, Scrum, Kanban, Jira, Git'],
        ['Consulting & pre-sales', 'AI adoption consulting for businesses, pre-sales, product demos, client workshops'],
        ['How I run', 'Start-up driven: two start-ups behind me, data-driven decisions, fully remote, B2B contracts preferred'],
      ], groups: [
        ['AI and agents', 'chip', ['Agents', 'Agent protocols', 'Harnesses & AI coding', 'Models I work with', 'Model engineering', 'Retrieval & documents']],
        ['Back end and data', 'gear', ['Back end', 'Data & workflows', 'Security & compliance']],
        ['Front end and mobile', 'computer', ['TypeScript', 'Vercel stack', 'Mobile']],
        ['Cloud and quality', 'net', ['Cloud & platforms', 'Observability', 'Testing']],
        ['Leadership', 'flag', ['Leadership', 'Practice', 'Consulting & pre-sales', 'How I run']],
      ] },
    ],
  },
  {
    slug: 'experience', title: 'Experience',
    desk: { icon: 'log', label: 'Experience', file: 'EXPERIEN.TXT' },
    guide: 'The work history, newest job first.',
    heading: 'Where I have worked',
    blocks: [
      { jobs: [
        { role: 'Co-Founder & Head of Engineering', org: 'xHeal.ai', now: true, dates: 'Jun 2025 – now', place: 'Miami · remote',
          note: 'Designed and built xHeal from the ground up: an AI workspace for health practices and the app their clients use, live in the US and EU.' },
        { role: 'Co-Founder & Head of Engineering', org: 'ApplauseLab', now: true, dates: 'Jan 2025 – now', place: 'Varna · remote',
          note: 'Lead engineering of Atelier (app.atlr.ai), the AI operating system we build AI-native companies on, plus AgentPacks, integrations, evaluation systems and security. Consulted many client businesses on adopting AI: where it pays off, which workflow to start with and how to keep people in control.' },
        { role: 'Founder & CEO', org: 'BrainTech', now: true, dates: 'Sep 2022 – now', place: 'Sofia · remote',
          note: 'Boutique consultancy: AI-native applications, custom agent workflows, enterprise integrations.' },
        { role: 'Head of Engineering', org: 'MindNest', dates: 'Mar 2025 – Jul 2026', place: 'Varna · remote',
          note: 'Technical strategy and architecture for an AI learning and mentorship platform.' },
        { role: 'Senior IT Consultant', org: 'Do IT Wise (now Inetum)', dates: 'Dec 2023 – Jun 2025', place: 'remote',
          note: 'Integrated SAP with ServiceNow, ran client workshops, mentored junior engineers.' },
        { role: 'Co-Founder & Host', org: 'BalchikCon', dates: 'Aug 2023 – Aug 2025', place: 'Balchik',
          note: 'Co-led an IT career event for 300+ attendees, with 85% year-on-year growth.' },
        { role: 'Full-stack Software Engineer', org: 'PSIT Software', dates: 'Feb 2023 – Nov 2023', place: 'Trondheim · remote',
          note: 'ERP development with ASP.NET Core, Angular, React and SQL Server.' },
        { role: 'Full-stack Software Engineer', org: 'bet365', dates: 'Mar 2022 – Sep 2022', place: 'Sofia',
          note: 'Gaming features, RESTful APIs and data integrations with ASP.NET Core, React and SQL Server.' },
        { role: 'Software Engineer', org: 'Sensata Technologies', dates: 'Dec 2020 – Mar 2022', place: 'Sofia',
          note: 'Control software for in-house production lines, vision systems and robotics.' },
        { role: 'Software Engineer Intern', org: 'U.S. Embassy in Bulgaria', dates: 'Apr 2018 – Dec 2019', place: 'Sofia',
          note: 'Internal applications with ASP.NET MVC, Entity Framework and Azure.' },
      ] },
    ],
  },
  {
    slug: 'education', title: 'Education',
    desk: { icon: 'books', label: 'Education', file: 'EDUCATIO.TXT' },
    guide: 'What everything else builds on: his degree, certificates and the Anthropic courses, each with a verify link.',
    heading: 'Degree, courses and certificates',
    blocks: [
      { jobs: [
        { role: 'BSc, Computer Science', org: 'New Bulgarian University', dates: '2016 – Jan 2026',
          note: 'Software development, OOP, design patterns, data structures and algorithms, databases, operating systems, cloud, Linux, mathematics.' },
        { role: 'Software Engineering', org: 'Software University (SoftUni)', dates: '2016 – 2018',
          note: 'OOP, SOLID, design patterns, SQL, C#, ASP.NET, HTML, CSS, JavaScript.' },
      ] },
      { h: 'Certificates' },
      { jobs: [
        { role: 'Claude in Amazon Bedrock', org: 'Anthropic' },
        { role: 'Certified Application Developer', org: 'ServiceNow' },
        { role: 'Certified Implementation Specialist – IT Service Management', org: 'ServiceNow' },
        { role: 'Certified System Administrator', org: 'ServiceNow' },
        { role: 'Team Leader', org: 'Software University (SoftUni)', dates: 'Feb 2024' },
        { role: 'Kanban System Design', org: 'Kanban University' },
        { role: 'Software Technologies', org: 'SoftUni', dates: 'Feb 2017 · 6.00/6.00' },
        { role: 'Programming Basics', org: 'SoftUni', dates: 'Oct 2016 · 6.00/6.00' },
      ] },
      { h: 'Anthropic Academy · May 2026' },
      { list: [
        ['Claude Code in Action', 'verify ↗', 'https://verify.skilljar.com/c/vki8w42pbsag'],
        ['Claude Code 101', 'verify ↗', 'https://verify.skilljar.com/c/co2w5c3pxjzd'],
        ['Introduction to Model Context Protocol', 'verify ↗', 'https://verify.skilljar.com/c/mw43wd2crzvg'],
        ['Model Context Protocol: Advanced Topics', 'verify ↗', 'https://verify.skilljar.com/c/mzcjzk88hnes'],
        ['Introduction to agent skills', 'verify ↗', 'https://verify.skilljar.com/c/vhqyh899iivq'],
        ['Introduction to subagents', 'verify ↗', 'https://verify.skilljar.com/c/69og93s4jwgq'],
        ["Claude with Google Cloud's Vertex AI", 'verify ↗', 'https://verify.skilljar.com/c/3uhyynuc6cdc'],
        ['Claude 101', 'verify ↗', 'https://verify.skilljar.com/c/ycwa7t9kq9i6'],
        ['Introduction to Claude Cowork', 'verify ↗', 'https://verify.skilljar.com/c/9v9sc7tbnop4'],
        ['AI Capabilities and Limitations', 'verify ↗', 'https://verify.skilljar.com/c/wz9qidqcatnt'],
      ] },
      { h: 'Anthropic · AI Fluency · May 2026' },
      { list: [
        ['AI Fluency: Framework & Foundations', 'verify ↗', 'https://verify.skilljar.com/c/vwcqn767em9n'],
        ['Teaching the AI Fluency Framework', 'verify ↗', 'https://verify.skilljar.com/c/gvpuo9wgca4a'],
        ['AI Fluency for educators', 'verify ↗', 'https://verify.skilljar.com/c/3kdou9kuvqtb'],
        ['AI Fluency for nonprofits', 'verify ↗', 'https://verify.skilljar.com/c/uiyrpyjp8oew'],
        ['AI Fluency for small businesses', 'verify ↗', 'https://verify.skilljar.com/c/nq8joycrzn9k'],
        ['AI Fluency for students', 'verify ↗', 'https://verify.skilljar.com/c/5vd4h7q6tii4'],
      ] },
    ],
  },
  {
    slug: 'how-i-work', title: 'How I work',
    desk: { icon: 'gear', label: 'How I work', file: 'HOWIWORK.TXT' }, view: { title: 'Project plan', w: 560 },
    guide: 'How Kalin runs a project: start with one workflow, pilot it, then grow it.',
    heading: 'How I run a project',
    blocks: [
      { steps: [
        ['zoom', 'Start', 'with one valuable workflow'],
        ['gear', 'Pilot', 'build it, supervised'],
        ['quote', 'Validate', 'with the people who know the work'],
        ['flag', 'Production', 'move it in step by step'],
      ] },
      { h: 'On every project' },
      { cards: [
        ['notepad', 'Architecture first', 'Design before code.'],
        ['terminal', 'Automate the boring', 'CI/CD and best practices.'],
        ['books', 'Teach as I go', 'Workshops and mentoring.'],
      ] },
    ],
  },
  {
    slug: 'what-drives-me', title: 'What drives me',
    desk: { icon: 'bolt', label: 'What drives me', file: 'DRIVES.TXT' }, view: { title: 'What drives me', w: 400 },
    guide: 'What keeps him going, in three lines.',
    heading: 'What keeps me going',
    blocks: [
      { cards: [
        ['globe', 'Freedom', 'Working from anywhere.'],
        ['plane', 'Travel', 'New places, new cultures.'],
        ['heart', 'Impact', 'Software that helps people.'],
      ] },
    ],
  },
  {
    slug: 'interests', title: 'Interests',
    desk: { icon: 'picture', label: 'Interests', file: 'INTEREST.TXT' },
    guide: 'What he enjoys away from the keyboard, in four pictures.',
    heading: 'Away from the keyboard',
    blocks: [
      { pictures: [
        ['coffee', 'Coffee', ''],
        ['talk', 'Helping people into IT', 'BalchikCon, our IT event'],
        ['bike', 'Adrenaline sports', 'DopeZoo, extreme sports'],
        ['sea', 'The sea', 'Balchik, on the Black Sea'],
      ] },
    ],
  },
  {
    slug: 'recommendations', title: 'Recommendations',
    desk: { icon: 'quote', label: 'Recommen\u00addations', file: 'RECOMMEN.TXT' },
    guide: 'What other people say: recommendations from people who worked with and for Kalin.',
    heading: 'What other people say',
    blocks: [
      { quotes: [
        { name: 'Samuil Georgiev', title: 'Technical Administrator at ILUX', relation: 'reported to Kalin at ApplauseLab', date: 'Oct 2026',
          text: "I worked with Kalin during my internship at ApplauseLab, where he was my supervisor. He was the reason I could take on as much as I did. Kalin was always available for a quick face-to-face chat when I got stuck, and I never felt like a question was too basic to ask. He trusted me to run with things without micromanaging, which is exactly what helped me grow the most. When something needed fixing, his feedback was always honest and direct rather than sugar-coated. I learned a lot from him, not just about the codebase but about how to work as an engineer. I'm grateful for everything I learned from Kalin, and would gladly work with him again." },
        { name: 'Iliyan Paskov', title: 'Logistics Specialist', relation: 'reported to Kalin', date: 'Oct 2025',
          text: "Working with Kalin was an exceptional experience. As a Team Lead, he demonstrated outstanding leadership, technical expertise, and a deep understanding of modern web technologies. Kalin knows how to create an environment where every team member feels motivated and supported to do their best work. His clear communication, mentorship, and problem-solving skills made a real difference in our projects. I'm truly grateful for the opportunity to learn from him." },
        { name: 'Ivaylo Milanov', title: '.NET Developer', relation: 'reported to Kalin', date: 'Mar 2024',
          text: "During Kalin's tenure as our team lead, I was consistently impressed by their exceptional leadership skills and dedication to our projects. Kalin's ability to motivate and guide the team towards success was instrumental in achieving our goals. Their strong work ethic, attention to detail, and proactive approach make them an invaluable asset to any organization." },
        { name: 'Ivaylo Ivanov', title: 'JS Web Developer', relation: 'reported to Kalin', date: 'Feb 2024',
          text: "I had the opportunity to work with Kalin for three months. He always kept me motivated and shared his knowledge continuously during that time. His advice was always accurate, and his attitude positive. He is not only a great colleague but also a very good developer with many years of valuable experience. His work ethic is immaculate. He goes out of his way when you ask for help and guidance. It was a pleasure to be managed by him. Thank you for everything, Kalin!" },
        { name: 'Anton Todorov', title: 'Junior Full-Stack Developer', relation: 'reported to Kalin', date: 'Feb 2024',
          text: "I have had the pleasure of working with Kalin, and I can confidently say that he brings invaluable contributions to projects, consistently enhancing outcomes, while maintaining a stress-free process. He is adept at recognizing individual strengths and effectively delegating tasks, which has greatly contributed to every team's productivity and overall success." },
        { name: 'Alexander Karaatanasov', title: 'Lead iOS Engineer', relation: 'worked on the same team', date: 'Jul 2018',
          text: "Kalin is very inordinately creative person. His ideas always amazed me when we worked together on projects. His consistency is one of his strongest traits and his originality is his uniqueness. He always had ideas for something to add or change, so that things could pop out more and nothing is left unnoticed in his hands." },
        { name: 'Dimitar Nikolov', title: 'Software Engineer', relation: 'studied together', date: 'Jul 2018',
          text: "Working with Kalin was really good experience. He contributed a lot to the team and to the project by adding features, no one else thought about and fixing bugs no one else manage to fix. Every team will be lucky to have him because he never complains about the job, he just do it." },
      ] },
    ],
  },
  {
    slug: 'contact', title: 'Contact',
    desk: { icon: 'modem', label: 'Dial-Up Contact', file: 'CONTACT.TXT' },
    guide: 'This one dials out. GitHub, LinkedIn, DEV, email and phone are all here.',
    heading: 'ATDT KALIN',
    blocks: [
      { p: 'CONNECT 56000' },
      { list: [
        ['GitHub', 'github.com/ddxkalin', PROFILE.github],
        ['LinkedIn', 'in/kalinstoev9316', PROFILE.linkedin],
        ['DEV Community', 'dev.to/ddxkalin', PROFILE.devto],
        ['Email', PROFILE.email, PROFILE.email && `mailto:${PROFILE.email}`],
        ['Phone', PROFILE.phone, PROFILE.phone && `tel:${PROFILE.phone.replace(/\s/g, '')}`],
      ] },
    ],
  },
  {
    slug: 'cv', title: 'CV',
    desk: { icon: 'floppy', label: 'A: CV', file: 'CV.PDF' },
    guide: 'The CV is on the floppy: take it with you as a PDF. That is the end of the tour!',
    heading: 'A:\\> dir',
    blocks: [
      { list: [['CV.PDF', '1 file']] },
      { p: 'Take the short version with you.' },
      { download: 'cv' },
    ],
  },
];

/*
 * The PC on the desk: what the card says when you click a part. Keys are the part ids in js/scene/machine.js.
 * Brand names are printed as plain text on the 3D parts; no logos.
 */
export const HARDWARE = {
  cpu: { type: 'Processor', name: 'Intel Pentium MMX 233', specs: [['Socket', 'Socket 7'], ['Clock', '233 MHz (66 × 3.5)'], ['L1 cache', '32 KB']], note: 'Runs hot if you keep poking it.' },
  board: { type: 'Motherboard', name: 'ASUS TX97', specs: [['Socket', 'Socket 7'], ['Chipset', 'Intel 430TX'], ['Slots', 'ISA and PCI']] },
  ram: { type: 'Memory', name: 'Kingston 64 MB EDO', specs: [['Modules', '2 × 32 MB SIMM'], ['Pins', '72'], ['Speed', '60 ns']], note: 'SIMMs go in pairs, or it will not boot.' },
  chipset: { type: 'Chipset', name: 'Intel 430TX', specs: [['Memory', 'EDO and SDRAM'], ['Caches', 'the first 64 MB']], note: 'Which is why there are exactly 64 MB in it.' },
  bios: { type: 'BIOS + clock battery', name: 'Award Modular BIOS', specs: [['Version', '4.51PG'], ['Battery', 'CR2032']] },
  voodoo: { type: '3D accelerator', name: '3dfx Voodoo Graphics', specs: [['Memory', '4 MB'], ['Bus', 'PCI'], ['API', 'Glide']], note: '3D only: the picture from the S3 card passes through it.' },
  s3: { type: 'Video card', name: 'S3 Trio64V+', specs: [['Memory', '2 MB'], ['Bus', 'PCI']], note: 'Does the 2D. The Voodoo does the rest.' },
  sound: { type: 'Sound card', name: 'Creative Sound Blaster AWE64', specs: [['Voices', '64'], ['Synth', 'EMU8000'], ['Bus', 'ISA']] },
  net: { type: 'Network card', name: '3Com EtherLink III', specs: [['Model', '3C509B'], ['Speed', '10 Mbps'], ['Bus', 'ISA']], note: 'For LAN parties.' },
  psu: { type: 'Power supply', name: 'Enermax 250 W', specs: [['Form', 'AT'], ['Rails', '±5 V, ±12 V']] },
  hdd: { type: 'Hard drive', name: 'Quantum Fireball ST', specs: [['Size', '4.3 GB'], ['Speed', '5,400 rpm'], ['Bus', 'IDE']] },
  cdrom: { type: 'CD-ROM drive', name: 'Mitsumi FX240', specs: [['Speed', '24×'], ['Bus', 'IDE (ATAPI)']], note: 'The disc in the tray is a friend’s copy. Honest.' },
  floppy: { type: 'Floppy drive', name: 'TEAC FD-235HF', specs: [['Disk', '3.5″, 1.44 MB'], ['Speed', '300 rpm']], note: 'The disk sticking out is the CV. Click it.' },
};

/*
 * Projects. What the browser window on the monitor shows:
 *   url + embed: true  → the live site inside the window
 *   recording          → a silent looping screen recording (mp4)
 *   poster             → a still image (also the recording's first frame)
 * Set embed: true only after checking the site allows being framed.
 * embedOrigins: where the site allows framing; anywhere else (e.g. a local preview) the recording plays instead.
 * The list order is the folder order: xHeal, ApplauseLab and Atelier always stay first; add new projects after them.
 */
// How the Projects window groups them. Every project belongs to one group.
export const PROJECT_GROUPS = [
  ['Now', ['xheal', 'applauselab', 'atelier', 'hamal', 'assistants']],
  ['Tools you can install', ['show-off', 'worktreetrim', 'sleepchart']],
  ['Earlier', ['mindnest', 'fdaas', 'balchikcon', 'moviedb', 'meow', 'datingapp', 'dopezoo']],
];

export const PROJECTS = [
  {
    slug: 'xheal', name: 'xHeal',
    summary: 'An AI practice workspace built on the health data clients choose to share, with an app that keeps their health in one place.',
    role: 'Co-Founder & Head of Engineering', status: 'Live · Provider Workspace on the web, client app on the App Store and Google Play',
    about: 'xHeal connects a practice with the health picture its clients build in their own app. In Provider Workspace, the team opens a record and sees what changed since the last visit: labs, wearables, journal and routine. One workspace covers the client CRM, biomarkers, an AI scribe, xHeal AI with sources listed for every answer, care plans, booking and analytics. Clients choose what they share, and the agreed plan becomes a routine in their app.',
    did: [
      'Designed and built the platform from the ground up as co-founder',
      'Provider Workspace for clinics and practices, and the iOS and Android app their clients use',
      'Health data ingestion from wearables, Apple Health, lab reports and DEXA scans',
      'AI chat and agent workflows over the records each client shares',
      'Cloud infrastructure, observability and HIPAA, GDPR and SOC 2 readiness',
    ],
    stack: ['React Native', 'React', 'Python', 'FastAPI', 'Temporal', 'PostgreSQL', 'LLMs', 'AWS', 'Kubernetes', 'Grafana'],
    url: 'https://xheal.ai', embed: true, embedOrigins: ['https://ddxkalin.github.io'],   // set in its CloudFront headers policy
    recording: 'media/projects/xheal/recording.mp4', poster: 'media/projects/xheal/poster.jpg',
  },
  {
    slug: 'applauselab', name: 'ApplauseLab',
    summary: 'AI-native workflows with human control: repeatable work runs as a system, people approve the decisions.',
    role: 'Co-Founder & Head of Engineering', status: 'Operating with clients',
    about: 'ApplauseLab takes repeatable work off a team’s desk and turns it into supervised AI workflows. The client sets the rules and approval points; the workflow prepares, checks and follows through. Work starts with one workflow, a definition workshop and a proposal, then moves into production step by step.',
    did: [
      'Lead engineering of Atelier (app.atlr.ai), the AI operating system ApplauseLab builds AI-native companies on: governed agents with receipts and approvals, one data spine, CRM/ERP modules, and deployment as SaaS or in the customer’s own cloud (see the Atelier project)',
      'Consulted many client businesses on AI adoption: workshops to find the right first workflow, then pilots that grew into daily use',
      'AgentPacks: packaged agents and skills for recurring business work',
      'Integrations with the tools clients already use, including Model Context Protocol (MCP) servers and Agent-to-Agent (A2A) hand-offs',
      'Evaluation systems and security for agents in production',
    ],
    stack: ['TypeScript', 'Effect', 'Anthropic', 'OpenAI', 'AWS'],
    url: 'https://applauselab.ai', embed: true, embedOrigins: ['https://ddxkalin.github.io'],   // set in its CloudFront headers policy
    recording: 'media/projects/applauselab/recording.mp4', poster: 'media/projects/applauselab/poster.jpg',
  },
  {
    slug: 'atelier', name: 'Atelier',
    summary: 'The AI operating system for an organisation: website, CRM, ERP, AI agents and workflow automation on one governed data spine.',
    role: 'Built at ApplauseLab', status: 'app.atlr.ai',
    about: 'Instead of eight tools that each trap context, a company runs on one versioned, permissioned workspace it owns, hosted or in its own cloud. Describe an app and it gets built on live data; docs are multiplayer, with agent sessions anchored inline.',
    did: [
      'AI agents as durable workers with versioned definitions, given authority per run, never standing',
      'Every agent action leaves a receipt, and revoking access removes an agent’s presence instantly',
      'Human-in-the-loop approvals: internal writes run freely, anything external waits for a yes',
      'One data spine where every read and write is receipted',
      'CRM, ERP, websites and customer portals, generated apps bound to live data, and multiplayer docs',
      'Enterprise integrations through connectors and webhooks, plus Voice AI',
      'Runs as SaaS or inside a customer’s own infrastructure, with Claude, ChatGPT, Gemini or local models',
      'Ready-made accelerators (websites, portals, CRM, ERP, voice and sales assistants, knowledge bases), built from Atelier’s own components',
    ],
    stack: ['TypeScript', 'Effect', 'Anthropic', 'OpenAI', 'AWS'],
    url: 'https://app.atlr.ai/', embed: false,      // sends frame-ancestors 'self', so it can't be embedded
    recording: null, poster: 'media/projects/atelier/poster.svg',
  },
  {
    slug: 'show-off', name: 'Show-Off',
    summary: 'An open-source library for guided onboarding tours in React Native and Expo apps.',
    role: 'Built at ApplauseLab', status: 'Open source · MIT · published on npm',
    about: 'Guide users across screens, modals and bottom sheets. A tour can highlight a control, wait for the user to tap it and save progress so they can pick up where they left off.',
    stack: ['React Native', 'Expo', 'TypeScript'],
    url: 'https://showoff.applauselab.ai', urlLabel: 'Visit Show-Off',
    links: [['View on npm', 'https://www.npmjs.com/package/@applauselab/show-off']],
    install: 'npm install @applauselab/show-off',
    poster: 'media/projects/show-off/poster.jpg',
  },
  {
    slug: 'worktreetrim', name: 'worktreeTrim',
    summary: 'A desktop app and terminal tool that show what each Git worktree is running.',
    about: 'See which checkout owns a process, a listening port or a Docker Compose service. Compare resource usage across worktrees and review what will stop before you clean up.',
    stack: ['Rust', 'Ratatui', 'GPUI'],
    url: 'https://worktreetrim.vercel.app/', urlLabel: 'Visit worktreeTrim',
    links: [['View on GitHub', 'https://github.com/ddxkalin/worktreeTrim']],
    poster: 'media/projects/worktreetrim/poster.jpg',
  },
  {
    slug: 'hamal', name: 'Hamal',
    summary: 'A local agentic harness for coding agents: durable runs, typed capabilities and explicit safety boundaries.',
    role: 'Built at ApplauseLab', status: 'Experimental private preview',
    about: 'Most coding agents look simple while they are still a prompt box. Hamal makes the hard part explicit: which project the model may touch, whether it was trusted, what needs a confirmation, and what happens when a run is interrupted. The model proposes actions; the harness decides how they become local repository work.',
    did: [
      'Project trust and boundaries that every tool call is checked against',
      'Durable sessions in SQLite: runs can pause, resume and be steered',
      'Context budgets and compaction for long coding sessions',
      'Typed, hot-reloading capabilities that keep the last good version on failure',
      'An interactive terminal UI and a plain headless mode',
    ],
    stack: ['TypeScript', 'Effect', 'Bun', 'SQLite', 'OpenTUI', 'Anthropic', 'OpenAI'],
    url: 'https://applauselab.ai/blog/hamal-agentic-harness/', embed: true, embedOrigins: ['https://ddxkalin.github.io'],
    recording: 'media/projects/hamal/recording.mp4', poster: 'media/projects/hamal/poster.jpg',
  },
  {
    slug: 'sleepchart', name: 'Apple Sleep Chart (npm)',
    summary: 'An open-source React Native component that draws sleep stages the way the iOS Health app does. Anyone can install it from npm.',
    role: 'Author & maintainer', status: 'Open source · MIT · published on npm',
    about: 'A hypnogram of Awake, REM, Core and Deep sleep for React Native apps on iOS and Android. Drag across the chart and a cursor shows the stage and times under your finger. The phone gives a light haptic tick each time you cross into a new stage. It is free to use under the MIT licence: install it from npm and pass in your sleep segments.',
    did: [
      'Designed and published the package to npm, with an example app for iOS and Android',
      'Pan-gesture cursor with an info card, and spring animations with Reanimated',
      'Optional haptic feedback at segment boundaries, turned off quietly if the haptics library is not installed',
      'Themes: override any colour or stage label, with dark mode built in on iOS',
      'TypeScript first: all types exported, plus an onSegmentChange callback for the host app',
    ],
    stack: ['React Native', 'TypeScript', 'Reanimated', 'Gesture Handler', 'react-native-svg', 'npm'],
    url: 'https://www.npmjs.com/package/react-native-apple-sleep-chart', urlLabel: 'View on npm', embed: false,
    links: [['Source on GitHub', 'https://github.com/ddxkalin/react-native-apple-sleep-chart']],
    install: 'npm install react-native-apple-sleep-chart',
    recording: null, poster: 'media/projects/sleepchart/poster.svg',
  },
  {
    slug: 'assistants', name: 'Personal Assistants',
    summary: 'AI personal assistants, built on Hermes agents, that run a charity’s whole online presence from one place.',
    role: 'Built at ApplauseLab', status: 'For a European charity organisation',
    did: [
      'Agents that manage the organisation’s social profiles, website and CMS',
      'The agents write the content and create the images themselves, then schedule when each post goes out',
      'The team stays in charge: they decide what gets built and published',
    ],
    stack: ['Hermes agents'],
    url: null, embed: false, recording: null, poster: 'media/projects/assistants/poster.svg',
  },
  {
    slug: 'mindnest', name: 'MindNest',
    summary: 'A calm mind for ambitious people: short, practical notes for people who overthink or run close to empty.',
    role: 'Head of Engineering', status: 'Mar 2025 – Jul 2026',
    about: 'MindNest started as an AI learning and mentorship app for the creator economy. The team paused to listen to its users, and it now shares calm, practical notes every week, including a free seven-day Calm Week guide.',
    did: [
      'Technical strategy and system architecture for the platform',
      'Back-end services, background workflows and an AI agent framework',
      'Led the engineering team from first version to production',
    ],
    stack: ['Python', 'FastAPI', 'Temporal', 'Go', 'Kubernetes', 'AWS'],
    url: 'https://mindnestai.com/', embed: true, recording: null, poster: 'media/projects/mindnest/poster.jpg',
  },
  {
    slug: 'fdaas', name: 'FDAAS',
    summary: 'Foundation data as a service: take messy customer spreadsheets and load them into ServiceNow, mapped and validated.',
    role: 'Co-founder & engineer', status: 'Feb – Aug 2024 · start-up before xHeal',
    about: 'Getting a company’s foundation data (locations, companies, configuration items) into ServiceNow usually means weeks of manual spreadsheet mapping. FDAAS automated it: it reads the target tables’ schemas from ServiceNow, uses LLMs to map the customer’s columns to the right fields, then streams the file through transformation, profiling and validation before loading it.',
    did: [
      'Schema discovery over the ServiceNow REST API, orchestrated as Temporal workflows with retries',
      'AI field mapping with LangChain and GPT: exact matches, AI-assisted matches and multi-field splits (e.g. one address into street, city and postcode), combined into one mapping',
      'Retrieval over ServiceNow data-model docs with FAISS and Pinecone, plus a chat-style onboarding prototype',
      'Streaming ETL: uploads land in MinIO, events fan rows into Kafka topics, a Quix Streams processor applies the mapping and tracks progress per pipeline',
      'Data validation against the target schema: mandatory fields, lengths, types, and country and city checks',
      'Flask API for uploads, mappings, pipeline progress and results, used by a terminal UI built with Ink',
    ],
    stack: ['Python', 'Temporal', 'Kafka', 'Quix Streams', 'Apache Flink', 'MinIO', 'Flask', 'SQLAlchemy', 'pandas', 'LangChain', 'OpenAI', 'FAISS', 'Pinecone', 'ServiceNow', 'TypeScript', 'Ink'],
    url: null, embed: false, recording: null, poster: 'media/projects/fdaas/poster.svg',
  },
  {
    slug: 'balchikcon', name: 'BalchikCon',
    summary: 'An event that helps people break into IT: talks, workshops and mentors.',
    role: 'Co-Founder & Host', status: 'Aug 2023 – Aug 2025 · Balchik',
    about: 'BalchikCon brings developers, students and career changers together by the sea for a day of talks, hands-on workshops and mentoring, with the goal of getting more people into tech.',
    did: [
      'Co-founded the event and hosted it on stage',
      'Grew it to 300+ attendees, with 85% growth year on year',
      'Brought in speakers, mentors and partners from the local tech scene',
    ],
    stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/balchikcon/poster.svg',
  },
  {
    slug: 'moviedb', name: 'MovieDB',
    summary: 'A web app that lists movie titles by category, with an admin area for managing the catalogue.',
    role: null, status: 'Early project', about: 'Built while learning ASP.NET MVC: visitors browse films and festivals by category, and an admin area manages the catalogue.', stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/moviedb/poster.jpg',
  },
  {
    slug: 'meow', name: 'Meow',
    summary: 'A friendly platform for cats and their owners: show off your cat, or adopt one through volunteer rescue groups.',
    role: null, status: 'Early project', about: 'A template for connecting cat owners with volunteer rescue groups. Owners show off their cats, and anyone can find a kitty to adopt.', stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/meow/poster.jpg',
  },
  {
    slug: 'datingapp', name: 'Dating App',
    summary: 'A dating app built to compare Angular and React on the same .NET back end.',
    role: null, status: 'Early project', about: 'Built to compare Angular and React on the same .NET Web API, and to choose the stack for a pet-dating start-up idea.', stack: ['Angular 9', '.NET Core 3 Web API', 'Entity Framework Core', 'SQL Server'],
    url: null, embed: false, recording: 'media/projects/datingapp/recording.mp4', poster: 'media/projects/datingapp/poster.jpg',
  },
  {
    slug: 'dopezoo', name: 'DopeZoo',
    summary: 'A site for a collective of extreme-sports riders, artists, musicians and traceurs.',
    role: null, status: 'Early project', about: 'A site for a collective of riders, artists, musicians and freerunners whose hobbies come together in one community.', stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/dopezoo/poster.jpg',
  },
];
