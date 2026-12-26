export const languages = ['es', 'en'] as const;
export type Lang = (typeof languages)[number];

/** Rutas de `[lang]`: /es/ y /en/. La raíz solo redirige (nginx.conf y src/pages/index.astro). */
export const langPaths = () =>
  languages.map((lang) => ({
    params: { lang },
    props: { lang },
  }));

export const href = (lang: Lang, path = '') => `/${lang}/${path}`;

export const formatDate = (lang: Lang, date: Date) =>
  date.toLocaleDateString(lang, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

export const formatMonth = (lang: Lang, month: string) =>
  new Date(`${month}-01`).toLocaleDateString(lang, { month: 'short', year: 'numeric', timeZone: 'UTC' });

const es = {
  switchLabel: 'English',
  theme: { system: 'Tema: el del sistema', light: 'Tema: claro', dark: 'Tema: oscuro' },
  skip: 'Saltar al contenido',
  mainNav: 'Principal',
  nav: { experience: 'Experiencia', projects: 'Proyectos', blog: 'Blog', contact: 'Contacto' },
  home: {
    title: 'David González, ingeniero de software',
    description: 'Ingeniero de software en Madrid con más de 4 años de experiencia, especializado en automatización de procesos, integración de IA y herramientas web a medida.',
    greeting: 'Hola, soy',
    // Admite HTML: <strong> marca lo destacado.
    intro:
      'Más de 4 años de experiencia. Ingeniero de software en Madrid, España. Especializado en <strong>automatización de procesos</strong>, <strong>integración de IA</strong> y <strong>herramientas web a medida</strong>.',
    write: 'Escríbeme',
  },
  experience: { present: 'actualidad' },
  projects: { builtWith: 'Hecho con' },
  dienes: {
    summary:
      'Un servidor DNS para tu red que detecta las IP bloqueadas por tu operador y desvía solo ese tráfico por un proxy, sin tocar el router ni configurar cada dispositivo.',
    screenshot: 'Panel web de dienes con consultas DNS, latencia, respuestas modificadas y gráficas de las últimas 24 horas',
    link: 'Ver dienes en GitHub',
  },
  plusti: {
    summary:
      'Una web para consultar los canales y la programación de Movistar+ día a día, y llevar la guía a tu reproductor en formato XMLTV. Los datos se recopilan automáticamente mediante web scraping.',
    screenshot: 'Guía de programación de Plusti, con los canales en filas, los programas por horas y los que están en emisión resaltados',
    link: 'Visitar plusti.app',
  },
  blog: {
    title: 'Blog',
    description: 'Artículos de David González sobre desarrollo de software.',
    latest: 'Últimas entradas',
    all: 'Ver todas',
    empty: 'Todavía no hay entradas publicadas.',
    toc: 'Contenido',
    back: 'Volver al blog',
    draft: 'Borrador',
  },
  contact: { title: 'Contacto', text: '¿Tienes una propuesta o una pregunta? Escríbeme un correo.' },
};

const en: typeof es = {
  switchLabel: 'Español',
  theme: { system: 'Theme: system', light: 'Theme: light', dark: 'Theme: dark' },
  skip: 'Skip to content',
  mainNav: 'Main',
  nav: { experience: 'Experience', projects: 'Projects', blog: 'Blog', contact: 'Contact' },
  home: {
    title: 'David González, software engineer',
    description: 'Software engineer in Madrid with over 4 years of experience, specialized in process automation, AI integration and custom web tools.',
    greeting: "Hi, I'm",
    intro:
      'Over 4 years of experience. Software engineer in Madrid, Spain. Specialized in <strong>process automation</strong>, <strong>AI integration</strong> and <strong>custom web tools</strong>.',
    write: 'Email me',
  },
  experience: { present: 'present' },
  projects: { builtWith: 'Built with' },
  dienes: {
    summary:
      'A DNS server for your network that detects IPs blocked by your ISP and routes only that traffic through a proxy, without touching your router or configuring each device.',
    screenshot: 'The dienes web panel showing DNS queries, latency, changed answers and charts for the last 24 hours',
    link: 'View dienes on GitHub',
  },
  plusti: {
    summary:
      'A website for browsing the channels and daily TV schedule of Movistar+, a Spanish TV platform, and loading the guide into your player in XMLTV format. The data is collected automatically through web scraping.',
    screenshot: 'The Plusti TV guide, with channels in rows, programs by time and those currently airing highlighted',
    link: 'Visit plusti.app',
  },
  blog: {
    title: 'Blog',
    description: 'Articles by David González about software development.',
    latest: 'Latest posts',
    all: 'View all',
    empty: 'No posts published yet.',
    toc: 'Contents',
    back: 'Back to the blog',
    draft: 'Draft',
  },
  contact: { title: 'Contact', text: 'Have a proposal or a question? Send me an email.' },
};

export const ui = { es, en };
