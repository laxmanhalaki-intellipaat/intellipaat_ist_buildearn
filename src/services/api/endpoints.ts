/**
 * Paths on {API_URL} called outside the RTK Query API (services/api/earn),
 * e.g. the token refresh, which must not go through the 401 interceptor.
 */
export const endpoints = {
  auth: {
    /** POST { email, password } → { accessToken, refreshToken, user } */
    login: '/auth/login',
    /** POST { refreshToken } → new tokens; the refresh token rotates */
    refresh: '/auth/refresh',
    /** POST { refreshToken } */
    logout: '/auth/logout',
  },
} as const;
