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
  city: 'Sofia, Bulgaria',
  github: 'https://github.com/ddxkalin',
  linkedin: 'https://www.linkedin.com/in/kalinstoev9316/',
  email: null,
  cv: null,                      // e.g. 'media/cv.pdf'
};

// id = the part in the 3D machine, slug = the address (#/slug)
export const SECTIONS = [
  {
    id: 'cpu', slug: 'about', part: 'CPU', title: 'About',
    heading: 'Who is running this machine',
    blocks: [
      { p: 'Born by the sea, raised in the city. I write software so I can work from anywhere, and so the things I build save people time — sometimes more than time.' },
      { dl: [['Role', PROFILE.role], ['Base', PROFILE.city], ['Current focus', null]] },
    ],
  },
  {
    id: 'gpu', slug: 'now', part: 'Video card', title: 'Now',
    heading: 'On screen right now',
    blocks: [
      { p: 'What I am building this year.', dim: true },
      { dl: [['Product', null], ['My part', null], ['Stack', null]] },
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
      { list: [
        ['DIMM 1 · Back end', 'C#, ASP.NET Core, SQL'],
        ['DIMM 2 · Front end', 'TypeScript, React'],
        ['DIMM 3 · Tooling', 'Docker, Git, RabbitMQ'],
        ['DIMM 4 · Leadership', null],
      ] },
    ],
  },
  {
    id: 'bios', slug: 'experience', part: 'BIOS + clock battery', title: 'Experience',
    heading: 'What the machine remembers',
    blocks: [
      { list: [
        [PROFILE.role, null],
        ['bet365', 'Full-stack developer'],
        ['Sensata Technologies', 'Software engineer'],
        ['U.S. Department of State', 'Intern developer'],
      ] },
    ],
  },
  {
    id: 'board', slug: 'education', part: 'Motherboard', title: 'Education',
    heading: 'What everything is plugged into',
    blocks: [
      { list: [
        ['New Bulgarian University', 'Informatics, BSc'],
        ['Software University', 'Software engineering'],
      ] },
      { dl: [['Certificates', null]] },
    ],
  },
  {
    id: 'chipset', slug: 'how-i-work', part: 'Chipset', title: 'How I work',
    heading: 'How the parts talk to each other',
    blocks: [
      { p: 'I look for the shortest path that still holds up: less ceremony, faster delivery, results a team can rely on.' },
      { dl: [['Principles', null], ['Tools', null]] },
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
        ['Track 1', 'adrenaline sports'],
        ['Track 2', 'the sea'],
        ['Track 3', null],
      ] },
    ],
  },
  {
    id: 'sound', slug: 'recommendations', part: 'Sound card', title: 'Recommendations',
    heading: 'What other people say',
    blocks: [
      { dl: [['Quotes', null]] },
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
 */
export const PROJECTS = [
  {
    slug: 'xheal', name: 'xHeal',
    summary: null, role: null, stack: [],
    url: null, embed: false, recording: null, poster: null,
  },
  {
    slug: 'mindnest', name: 'MindNest',
    summary: null, role: null, stack: [],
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
