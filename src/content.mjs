// All text and links on the site. Edit this file to change the content.

export const site = {
  url: 'https://pontuspersson.se',
  title: 'Pontus Persson, systems & web developer in Östersund',
  description:
    'Pontus Persson is a systems and web developer in Östersund, Sweden. At Mina Bästa Polare since 2010. Games, geocache puzzle tools and side projects.',
};

export const person = {
  name: 'Pontus Persson',
  role: 'Systems & web developer',
  place: 'Östersund, Sweden',
  coords: 'N 63° 10′ E 014° 38′',
  email: 'hello@pontuspersson.se',
  github: 'https://github.com/pontus-persson',
  linkedin: 'https://www.linkedin.com/in/pontuspersson',
  bio: 'Systems & web developer in Östersund. On the trail at Mina Bästa Polare since 2010, with detours into games and geocache puzzles.',
};

export const work = {
  employer: 'Mina Bästa Polare',
  employerUrl: 'https://minabastapolare.se',
  since: 2010,
  intro: [
    'I bring technical ideas to life at Mina Bästa Polare, a web agency in Östersund. I often take a project the whole way, from the first architecture decisions to a launched site.',
    'Sixteen years at one agency means a lot of maintenance, upgrades and integrations too. Below are some of the projects I have built.',
  ],
  // Chronological, the same order as the trail on the map.
  waypoints: [
    {
      id: 'dalakraft',
      name: 'Dalakraft',
      years: '2012–2018',
      tag: 'site + Mina sidor',
      text: 'The public website of Dalakraft, and Mina sidor, the logged-in pages for their customers. I worked on several versions of both.',
      stack: ['PHP'],
    },
    {
      id: 'rusta',
      name: 'Rusta',
      years: '2014–2015',
      mapYears: '2014–15',
      tag: 'campaign sites',
      text: 'Campaign sites for Rusta in Sweden and Norway. In the outdoor-room campaign, visitors designed their own outdoor room with drag and drop.',
      stack: ['PHP', 'JavaScript'],
    },
    {
      id: 'emma',
      name: 'Emma',
      client: 'Gidås Hållbarhetsbyrå',
      years: '2021–2024',
      mapYears: '2021–24', // Short form for the map tag, which has little room.
      tag: 'climate tool',
      text: 'Emma, a climate-accounting tool for Gidås Hållbarhetsbyrå. Development of the first version and of Emma 2.0.',
      stack: [],
    },
    {
      id: 'eckero',
      name: 'Eckerö Linjen',
      years: '2025–2026',
      mapYears: '2025–26',
      tag: 'Statamic sites',
      text: 'A family of sites for several brands, built on Statamic and Laravel with one shared design system.',
      stack: ['Statamic', 'Laravel'],
    },
    {
      id: 'brodernaflytt',
      name: 'Bröderna Flytt',
      years: '2025–',
      tag: 'mover app + platform',
      text: 'A complete platform for a moving company. I am the only developer, from the first architecture decisions to the apps in the stores.',
      parts: [
        { name: 'Mover app', note: 'For the moving crew, released on iPhone and Android: schedules, tasks, time reports, damage reports and GPS tracking.' },
        { name: 'Dispatcher', note: 'A web tool for the office that plans the jobs and follows the crews.' },
        { name: 'GPS service', note: 'Reads the GPS units in the trucks and sends their positions to the platform.' },
      ],
      stack: ['Laravel', 'Inertia', 'Vue', 'React Native', 'Expo', 'Python'],
    },
  ],
};

export const projects = [
  {
    id: 'gcforge',
    name: 'GCForge',
    url: 'https://gcforge.net',
    urlLabel: 'gcforge.net',
    text: 'A toolbox for geocache puzzles. Paste the input, get the result, and see every step of how the tool got there.',
    stack: ['Laravel', 'Vue', 'Inertia', 'Tailwind'],
  },
  {
    id: 'vantage',
    name: 'Vantage',
    url: 'https://vantage.gcforge.net',
    urlLabel: 'vantage.gcforge.net',
    text: 'Build and solve multi-step puzzles on a satellite map. The whole puzzle lives encrypted in its URL: no database, no accounts.',
    stack: ['TypeScript', 'Leaflet', 'Web Crypto'],
  },
  {
    id: 'kotodama',
    name: 'Kotodama',
    status: 'In development',
    text: 'A Japanese teacher in the shape of an idle RPG. The Japanese you learn gives your character its power.',
    stack: ['Laravel', 'PWA'],
  },
];

export const caches =
  'I also hide puzzle geocaches around Östersund. The solutions stay out in the field.';

export const games = {
  intro:
    'Ludum Dare is a game jam where you make a game over one weekend. I often join forces with the Ludum Dare group in Östersund.',
  groupUrl: 'https://ludumdareosd.github.io/',
  ludumDare: [
    { title: "It's square to be a cube", jam: 'LD38', year: 2017, url: '/ld38/index.html' },
    { title: 'Esoteric alteration', jam: 'LD39', year: 2017, url: '/ld39/index.html' },
    { title: 'CARnage', jam: 'LD40', year: 2017, url: 'https://ldosd.github.io/ld40/index.html' },
    { title: 'Funk Escape', jam: 'LD41', year: 2018, url: 'https://ldosd.github.io/ld41/index.html' },
    { title: 'Sacrifications', jam: 'LD43', year: 2018, url: 'https://ldosd.github.io/ld43/index.html' },
    { title: 'Soulcraft', jam: 'LD45', year: 2019, url: 'https://ldosd.github.io/ld45/index.html' },
    { title: 'Guardian of the rite', jam: 'LD46', year: 2020, url: 'https://ludumdareosd.github.io/ld46/index.html' },
    { title: 'Fountain of death', jam: 'LD47', year: 2020, url: 'https://ludumdareosd.github.io/ld47/index.html' },
    { title: 'The Fall', jam: 'LD48', year: 2021, url: 'https://ludumdareosd.github.io/ld48/thefall/index.html' },
  ],
  playground: [
    { title: 'Sudoku', note: 'Client and solver', url: '/playground/sudoku/build/index.html' },
    { title: 'Three.js panorama', note: 'A skybox from a photo in Italy', url: '/playground/threejs-panorama/dist/client/index.html' },
    { title: 'Machine learning', note: 'Entities that learn', url: '/playground/machine-learning/index.html' },
    { title: 'Vektor', note: 'The start of a WebGL game engine', url: '/playground/vektor/index.html' },
    { title: 'Sierpinski triangle', note: 'A pattern from chaos', url: '/playground/sierpinski/index.html' },
  ],
};

export const kit = [
  { group: 'Backend', items: ['PHP', 'Laravel', 'Python', 'Flask', 'Node.js', 'MySQL'] },
  { group: 'Frontend', items: ['JavaScript', 'TypeScript', 'Vue', 'Inertia', 'React', 'HTML', 'CSS', 'Sass', 'Tailwind', 'Vite'] },
  { group: 'Apps', items: ['React Native', 'Expo'] },
  { group: 'CMS', items: ['WordPress', 'Drupal', 'Statamic'] },
  { group: 'Tools', items: ['Git', 'Linux servers', 'CI and deploy scripts'] },
];
