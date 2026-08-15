import { APP_ROUTES } from '../constants/app-routes.constants';

export interface RouteSeoConfig {
  title: string;
  description: string;
  robots?: string;
  ogType?: string;
}

export const SEO_BRAND = 'Verteae';

export const SEO_DEFAULT_DESCRIPTION =
  'Rutinas diarias de movilidad y corrección postural en pocos minutos. Mejora tu postura, alivia tensiones y crea el hábito con Verteae.';

export const SEO_OG_IMAGE_PATH = '/og-image.png';
export const SEO_OG_IMAGE_WIDTH = 1200;
export const SEO_OG_IMAGE_HEIGHT = 630;

export const SEO_INDEXABLE_PATHS = [APP_ROUTES.onboarding] as const;

export const SEO_DEFAULTS: RouteSeoConfig = {
  title: `${SEO_BRAND} — Postura y movilidad diaria`,
  description: SEO_DEFAULT_DESCRIPTION,
  robots: 'index, follow, max-image-preview:large, max-snippet:-1',
  ogType: 'website',
};

export const SEO_ROUTE_CONFIG: Record<string, RouteSeoConfig> = {
  onboarding: {
    title: 'Empieza tu rutina postural | Verteae',
    description:
      'Rutinas de pocos minutos para la postura de oficina. Elige tu objetivo, empieza hoy y te avisamos para que no se te olvide.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    ogType: 'website',
  },
  home: {
    title: 'Inicio | Verteae',
    description:
      'Tu rutina de postura y movilidad de hoy. Sigue tu progreso semanal y mantén la constancia.',
    robots: 'noindex, nofollow',
  },
  routine: {
    title: 'Rutinas | Verteae',
    description: 'Explora otras sesiones de movilidad y elige la de hoy.',
    robots: 'noindex, nofollow',
  },
  'routine/session': {
    title: 'Sesión en curso | Verteae',
    description: 'Sesión activa de ejercicios de postura y movilidad.',
    robots: 'noindex, nofollow',
  },
  'routine/preview': {
    title: 'Detalle de rutina | Verteae',
    description: 'Ejercicios, duración y contexto de la sesión antes de empezar.',
    robots: 'noindex, nofollow',
  },
  history: {
    title: 'Tu progreso | Verteae',
    description: 'Consulta tu historial de sesiones y constancia semanal.',
    robots: 'noindex, nofollow',
  },
  settings: {
    title: 'Ajustes | Verteae',
    description: 'Personaliza recordatorios, rutina y apariencia de Verteae.',
    robots: 'noindex, nofollow',
  },
  'settings/account': {
    title: 'Cuenta | Verteae',
    description: 'Gestiona tu cuenta y sincroniza tu progreso en la nube.',
    robots: 'noindex, nofollow',
  },
  'settings/feedback': {
    title: 'Sugerencias | Verteae',
    description: 'Envía ideas y comentarios para mejorar Verteae.',
    robots: 'noindex, nofollow',
  },
  'settings/contact': {
    title: 'Contacto | Verteae',
    description: 'Contacta con el equipo de Verteae para ayuda o sugerencias.',
    robots: 'noindex, nofollow',
  },
  'settings/faq': {
    title: 'Preguntas frecuentes | Verteae',
    description: 'Respuestas sobre cuenta, recordatorios, progreso y uso sin conexión en Verteae.',
    robots: 'noindex, nofollow',
  },
  'settings/privacy': {
    title: 'Política de Privacidad | Verteae',
    description: 'Información sobre cómo Verteae recopila, usa y protege tus datos personales.',
    robots: 'noindex, nofollow',
  },
  'settings/terms': {
    title: 'Términos de Uso | Verteae',
    description: 'Condiciones de uso de la aplicación Verteae.',
    robots: 'noindex, nofollow',
  },
};
