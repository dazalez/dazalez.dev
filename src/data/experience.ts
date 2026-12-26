import type { Lang } from '../i18n';

export interface Job {
  company: string;
  url?: string;
  /** Formato AAAA-MM */
  start: string;
  /** Formato AAAA-MM. Sin fecha de fin = puesto actual */
  end?: string;
  role: Record<Lang, string>;
  /** Una idea por punto: verbo de acción, contexto y resultado. Sin punto final. */
  highlights: Record<Lang, string[]>;
}

// Del puesto más reciente al más antiguo. Si se queda vacío, la sección
// "Experiencia" y su enlace del menú desaparecen de la web.
export const experience: Job[] = [
  {
    company: 'SATEC',
    start: '2023-08',
    role: { es: 'Software Developer', en: 'Software Developer' },
    highlights: {
      es: [
        'Automaticé procesos dependientes de herramientas externas, algunas de ellas heredadas, mediante web scraping',
        'Integré IA en herramientas mediante chatbots y servidores MCP, conectando los modelos con datos y funciones de otros sistemas',
        'Diseñé e implementé desde cero herramientas web a medida para gestionar incidencias y oportunidades de venta',
        'Desarrollé componentes reutilizables para varios proyectos internos',
      ],
      en: [
        'Automated processes dependent on external tools, including legacy systems, using web scraping',
        'Integrated AI into tools through chatbots and MCP servers, connecting models to data and functions in other systems',
        'Designed and built custom web tools from scratch to manage incidents and sales opportunities',
        'Developed reusable components for several internal projects',
      ],
    },
  },
  {
    company: 'SATEC',
    start: '2023-01',
    end: '2023-07',
    role: { es: 'Software Developer Intern', en: 'Software Developer Intern' },
    highlights: {
      es: [
        'Reduje más de un 50 % los tiempos de procesamiento de datos rediseñando la estructura de la base de datos',
        'Desarrollé nuevas funcionalidades para un proyecto en expansión',
        'Refactoricé código heredado para mejorar su legibilidad y mantenibilidad',
        'Validé el código existente y las nuevas funcionalidades mediante pruebas',
      ],
      en: [
        'Reduced data processing times by over 50% by redesigning the database structure',
        'Developed new features for a growing project',
        'Refactored legacy code to improve readability and maintainability',
        'Validated existing code and new features through testing',
      ],
    },
  },
];
