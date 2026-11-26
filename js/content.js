/*
 * All site content lives here. Nothing else needs editing to change text.
 *
 * Section blocks, rendered top to bottom on the monitor:
 *   { p: 'text' }                 paragraph            add  dim: true  for secondary text
 *   { h: 'text' }                 sub-heading
 *   { dl: [[label, value], …] }   label : value rows
 *   { list: [[left, right, href?], …] }   two-column rows, optional link
 *   { projects: true }            the project folder list
 *   { download: 'cv' }            CV download button (uses PROFILE.cv)
 * A value of null renders as "to be added".
 */

export const PROFILE = {
  name: 'Kalin Stoev',
  role: 'Head of Engineering',
  city: 'Balchik, Bulgaria / Bangkok, Thailand',
  github: 'https://github.com/ddxkalin',
  linkedin: 'https://www.linkedin.com/in/kalinstoev9316/',
  email: 'kstoev9316@gmail.com',
  cv: null,                      // e.g. 'media/cv.pdf'
};

// id = the part in the 3D machine, slug = the address (#/slug)
export const SECTIONS = [
  {
    id: 'cpu', slug: 'about', part: 'CPU', title: 'About',
    heading: 'Who is running this machine',
    blocks: [
      { p: 'This machine is run by Kalin Stoev. I focus on engineering dependable systems that connect AI with real workflows, business software, data and operational controls.' },
      { dl: [['Role', PROFILE.role], ['Base', PROFILE.city], ['Building', 'An AI health companion (xHeal), human-supervised AI workflows for businesses (ApplauseLab) and agentic developer tooling (Hamal)']] },
    ],
  },
  {
    id: 'gpu', slug: 'now', part: 'Video card', title: 'Now',
    heading: 'On screen right now',
    blocks: [
      { h: 'xHeal' },
      { p: 'An AI-powered health app that makes health understandable before it becomes critical, so people act early instead of reacting late. Live on the App Store in the US and EU.' },
      { h: 'ApplauseLab' },
      { p: 'Supervised AI operations for growing companies. I lead the engineering of Atelier, the operating system behind our work, plus AgentPacks, integrations, evaluation and security.' },
      { dl: [['Focus', 'Agentic AI, system architecture']] },
    ],
  },
  {
    id: 'hdd', slug: 'projects', part: 'Hard drive', title: 'Projects',
    heading: 'C:\\PROJECTS> dir',
    blocks: [
      { projects: true },
      { p: 'Open a folder to see the product on this monitor.', dim: true },
    ],
  },
  {
    id: 'ram', slug: 'skills', part: 'Memory', title: 'Skills',
    heading: 'What is loaded right now',
    blocks: [
      { stack: [
        ['DIMM 1 · Agents', 'Agentic AI, Hermes agents, harness building, MCP servers, LangGraph, LangChain, Flowise'],
        ['DIMM 2 · Models', 'LLM APIs (Anthropic, OpenAI), open-weight SLMs and LLMs, multi-model inference with routing, model evaluation, fine-tuning with MLX, LLM cost management'],
        ['DIMM 2b · Retrieval', 'RAG patterns, vector databases'],
        ['DIMM 3 · Back end', 'Python, FastAPI, Pydantic, ASP.NET Core, C#, Go'],
        ['DIMM 4 · TypeScript', 'TypeScript, Effect, React, Angular, DevExpress, terminal UIs (TUIs)'],
        ['Expansion slot · Mobile', 'iOS and Android apps with React Native'],
        ['L2 cache · Data & workflows', 'PostgreSQL, SQL Server, Temporal, RabbitMQ'],
        ['Bus · Observability', 'Grafana, Prometheus, SigNoz, Sentry'],
        ['BIOS · Cloud & platforms', 'AWS, Kubernetes, ServiceNow, ITSM, CI/CD'],
        ['Firmware · Practice', 'System architecture, Mermaid diagrams, Agile, Kanban, Jira, Git'],
        ['I/O · Pre-sales', 'Pre-sales, product demos, client workshops'],
        ['CPU flags · How I run', 'Start-up driven: two start-ups behind me, data-driven decisions, fully remote, B2B contracts preferred'],
      ] },
    ],
  },
  {
    id: 'bios', slug: 'experience', part: 'BIOS + clock battery', title: 'Experience',
    heading: 'What the machine remembers',
    blocks: [
      { jobs: [
        { role: 'Co-Founder & Head of Engineering', org: 'xHeal.ai', now: true, dates: 'Jun 2025 – now', place: 'Miami · remote',
          note: 'Designed and built xHeal from the ground up: AI-powered wellness, live in the US and EU.' },
        { role: 'Co-Founder & Head of Engineering', org: 'ApplauseLab', now: true, dates: 'Jan 2025 – now', place: 'Varna · remote',
          note: 'Lead engineering of Atelier, AgentPacks, integrations, evaluation systems and security.' },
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
    id: 'board', slug: 'education', part: 'Motherboard', title: 'Education',
    heading: 'What everything is plugged into',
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
    ],
  },
  {
    id: 'chipset', slug: 'how-i-work', part: 'Chipset', title: 'How I work',
    heading: 'How the parts talk to each other',
    blocks: [
      { p: 'Start with one valuable workflow. Build a supervised pilot, validate it with the people who know the work, then move it into production step by step.' },
      { list: [
        ['Architecture first', 'design before code'],
        ['Automate the boring', 'CI/CD, best practices'],
        ['Teach as I go', 'workshops, mentoring'],
      ] },
    ],
  },
  {
    id: 'psu', slug: 'what-drives-me', part: 'Power supply', title: 'What drives me',
    heading: 'Where the power comes from',
    blocks: [
      { list: [
        ['+12V', 'working from anywhere'],
        ['+5V', 'new places, new cultures'],
        ['+3.3V', 'software that helps people'],
      ] },
    ],
  },
  {
    id: 'cdrom', slug: 'interests', part: 'CD-ROM', title: 'Interests',
    heading: 'What is in the tray',
    blocks: [
      { list: [
        ['Track 1', 'coffee'],
        ['Track 2', 'helping people into IT'],
        ['Track 3', 'adrenaline sports'],
        ['Track 4', 'the sea'],
      ] },
    ],
  },
  {
    id: 'sound', slug: 'recommendations', part: 'Sound card', title: 'Recommendations',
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
    id: 'modem', slug: 'contact', part: 'Modem', title: 'Contact',
    heading: 'ATDT KALIN',
    blocks: [
      { p: 'CONNECT 56000' },
      { list: [
        ['GitHub', 'github.com/ddxkalin', PROFILE.github],
        ['LinkedIn', 'in/kalinstoev9316', PROFILE.linkedin],
        ['Email', PROFILE.email, PROFILE.email && `mailto:${PROFILE.email}`],
      ] },
    ],
  },
  {
    id: 'floppy', slug: 'cv', part: 'Floppy drive', title: 'CV',
    heading: 'A:\\> dir',
    blocks: [
      { list: [['CV.PDF', '1 file']] },
      { p: 'Take the short version with you.' },
      { download: 'cv' },
    ],
  },
];

/*
 * Projects. What the browser window on the monitor shows:
 *   url + embed: true  → the live site inside the window
 *   recording          → a silent looping screen recording (mp4)
 *   poster             → a still image (also the recording's first frame)
 * Set embed: true only after checking the site allows being framed.
 * embedOrigins: where the site allows framing; anywhere else (e.g. a local preview) the recording plays instead.
 */
export const PROJECTS = [
  {
    slug: 'xheal', name: 'xHeal',
    summary: 'AI-powered wellness that makes health understandable before it becomes critical. Live on the App Store in the US and EU.',
    role: 'Co-Founder & Head of Engineering', stack: [],
    url: 'https://xheal.ai', embed: true, embedOrigins: ['https://ddxkalin.github.io'],   // set in its CloudFront headers policy
    recording: 'media/projects/xheal/recording.mp4', poster: 'media/projects/xheal/poster.jpg',
  },
  {
    slug: 'applauselab', name: 'ApplauseLab',
    summary: 'Supervised AI operations for growing companies. Atelier brings digital presence, business operations, an AI workforce and enterprise foundations together.',
    role: 'Co-Founder & Head of Engineering', stack: [],
    url: 'https://applauselab.ai', embed: true, embedOrigins: ['https://ddxkalin.github.io'],   // set in its CloudFront headers policy
    recording: 'media/projects/applauselab/recording.mp4', poster: 'media/projects/applauselab/poster.jpg',
  },
  {
    slug: 'hamal', name: 'Hamal',
    summary: 'A local agentic harness for coding agents: durable runs, typed capabilities and explicit safety boundaries.',
    role: 'ApplauseLab', stack: ['TypeScript', 'Effect', 'Bun'],
    url: 'https://applauselab.ai/blog/hamal-agentic-harness/', embed: true, embedOrigins: ['https://ddxkalin.github.io'],
    recording: 'media/projects/hamal/recording.mp4', poster: 'media/projects/hamal/poster.jpg',
  },
  {
    slug: 'mindnest', name: 'MindNest',
    summary: 'An AI learning and mentorship platform for the digital creator economy.',
    role: 'Head of Engineering', stack: [],
    url: 'https://mindnestai.com/', embed: true, recording: null, poster: null,
  },
  {
    slug: 'balchikcon', name: 'BalchikCon',
    summary: 'An event that helps people break into IT: talks, workshops and mentors. 300+ attendees and 85% year-on-year growth.',
    role: 'Co-Founder & Host', stack: [],
    url: null, embed: false, recording: null, poster: null,
  },
  {
    slug: 'moviedb', name: 'MovieDB',
    summary: 'A web app that lists movie titles by category, with an admin area for managing the catalogue.',
    role: null, stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/moviedb/poster.jpg',
  },
  {
    slug: 'meow', name: 'Meow',
    summary: 'A friendly platform for cats and their owners: show off your cat, or adopt one through volunteer rescue groups.',
    role: null, stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/meow/poster.jpg',
  },
  {
    slug: 'datingapp', name: 'Dating App',
    summary: 'A dating app built to compare Angular and React on the same .NET back end.',
    role: null, stack: ['Angular 9', '.NET Core 3 Web API', 'Entity Framework Core', 'SQL Server'],
    url: null, embed: false, recording: 'media/projects/datingapp/recording.mp4', poster: 'media/projects/datingapp/poster.jpg',
  },
  {
    slug: 'dopezoo', name: 'DopeZoo',
    summary: 'A site for a collective of extreme-sports riders, artists, musicians and traceurs.',
    role: null, stack: [],
    url: null, embed: false, recording: null, poster: 'media/projects/dopezoo/poster.jpg',
  },
];
