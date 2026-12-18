export const PERSIST_KEY = 'root';
export const MMKV_ID = 'ist-build-earn';
export const KEYCHAIN_SERVICE = 'com.intellipaat.istbuildearn.auth';
export const DEFAULT_PAGE_SIZE = 20;

export const APP_NAME = 'IST Build & Earn';
/**
 * Deep link scheme. Must match the URL scheme registered natively
 * (ios Info.plist CFBundleURLSchemes, android intent-filter). Change all three
 * together when the bundle id is renamed.
 */
export const DEEP_LINK_SCHEME = 'istbuildearn://';

/** Demo account served by the mock API (shown on Sign in while mocks are on). */
export const DEMO_LOGIN = {
  email: 'aarav.sharma@ist.edu.in',
  password: 'Student@123',
} as const;
