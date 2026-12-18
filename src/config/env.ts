import Config from 'react-native-config';

export type AppEnv = 'development' | 'staging' | 'production';

/**
 * Values come from .env.<environment> (react-native-config). The defaults keep
 * the app booting without an .env file: every call is answered by the mock API
 * until a real backend exists (see featureFlags.mockApi).
 */
export const env = {
  APP_ENV: (Config.APP_ENV ?? 'development') as AppEnv,
  /** IST Build & Earn REST API */
  API_URL: Config.API_URL || 'https://api.ist-build-earn.local/v1',
  API_TIMEOUT: Number(Config.API_TIMEOUT ?? 20000),
  /** IST mobile APIs (app status / force update): {IST_API_URL}/V1/<module>.php?type=<api> */
  IST_API_URL: Config.IST_API_URL || 'https://intellipaat.com/mobile_apis_v3',
  /** WordPress REST API (legacy client, kept for the IST mobile APIs) */
  WP_API_URL:
    Config.WP_API_URL || 'https://tlms.intellipaat.com/wp-json/api/v1',
  /** IST LMS web app (help and support) */
  LMS_URL: Config.LMS_URL ?? 'https://tlms.intellipaat.com',
} as const;
