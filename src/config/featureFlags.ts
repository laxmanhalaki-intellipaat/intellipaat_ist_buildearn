import Config from 'react-native-config';

const isJest = typeof jest !== 'undefined';

/**
 * Static feature flags. Move to Firebase Remote Config when it is added.
 */
export const featureFlags = {
  /** Dark palette: dev builds only until design signs it off. */
  darkMode: __DEV__,
  /**
   * Answer every API call from the in-app mock server
   * (services/api/earn/mock) with sample data that changes as you use the app.
   * On in every build until the backend exists; USE_MOCK_API=false in the
   * .env file (then rebuild) sends calls to API_URL instead. Jest enables the
   * mock per test.
   */
  mockApi: !isJest && Config.USE_MOCK_API !== 'false',
  /**
   * How long the mock "mentor" takes to review a submission or an
   * application (ms). Short so the whole flow can be seen in one session.
   */
  mockReviewDelayMs: Number(Config.MOCK_REVIEW_DELAY_MS ?? 45000),
} as const;
