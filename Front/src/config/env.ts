/**
 * Point d'entrée unique des variables d'environnement.
 * Les variables VITE_* sont publiques : ne jamais y placer de secret.
 */
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? '/api',
  candidatureUrl: import.meta.env.VITE_CANDIDATURE_URL ?? 'https://candidatures-cefisi.com',
  siteName: import.meta.env.VITE_SITE_NAME ?? 'CEFISI',
  dataSource: import.meta.env.VITE_DATA_SOURCE ?? 'auto',
} as const
