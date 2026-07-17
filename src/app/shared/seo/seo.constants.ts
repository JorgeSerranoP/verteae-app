import { APP_ROUTES } from '../constants/app-routes.constants';

export interface RouteSeoConfig {
  title: string;
  description: string;
  robots?: string;
  ogType?: string;
}

export const SEO_BRAND = 'Align';

export const SEO_DEFAULT_DESCRIPTION =
  'Rutinas diarias de movilidad y corrección postural en pocos minutos. Mejora tu postura, alivia tensiones y crea el hábito con Align.';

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
    title: 'Empieza tu rutina postural | Align',
    description:
      'Configura tu rutina de movilidad y corrección postural en minutos. Elige tu objetivo, horario y recibe recordatorios personalizados.',
    robots: 'index, follow, max-image-preview:large, max-snippet:-1',
    ogType: 'website',
  },
  home: {
    title: 'Inicio | Align',
    description:
      'Tu rutina de postura y movilidad de hoy. Sigue tu progreso semanal y mantén la constancia.',
    robots: 'noindex, nofollow',
  },
  routine: {
    title: 'Elige tu rutina | Align',
    description:
      'Selecciona la sesión de movilidad y corrección postural que mejor encaje con tu día.',
    robots: 'noindex, nofollow',
  },
  'routine/session': {
    title: 'Sesión en curso | Align',
    description: 'Sesión activa de ejercicios de postura y movilidad.',
    robots: 'noindex, nofollow',
  },
  history: {
    title: 'Tu progreso | Align',
    description: 'Consulta tu historial de sesiones y constancia semanal.',
    robots: 'noindex, nofollow',
  },
  settings: {
    title: 'Ajustes | Align',
    description: 'Personaliza recordatorios, rutina y apariencia de Align.',
    robots: 'noindex, nofollow',
  },
  'settings/account': {
    title: 'Cuenta | Align',
    description: 'Gestiona tu cuenta y sincroniza tu progreso en la nube.',
    robots: 'noindex, nofollow',
  },
  'settings/feedback': {
    title: 'Sugerencias | Align',
    description: 'Envía ideas y comentarios para mejorar Align.',
    robots: 'noindex, nofollow',
  },
  'settings/contact': {
    title: 'Contacto | Align',
    description: 'Contacta con el equipo de Align para ayuda o sugerencias.',
    robots: 'noindex, nofollow',
  },
  'settings/faq': {
    title: 'Preguntas frecuentes | Align',
    description: 'Respuestas sobre cuenta, recordatorios, progreso y uso sin conexión en Align.',
    robots: 'noindex, nofollow',
  },
  'settings/privacy': {
    title: 'Política de Privacidad | Align',
    description: 'Información sobre cómo Align recopila, usa y protege tus datos personales.',
    robots: 'noindex, nofollow',
  },
  'settings/terms': {
    title: 'Términos de Uso | Align',
    description: 'Condiciones de uso de la aplicación Align.',
    robots: 'noindex, nofollow',
  },
};
