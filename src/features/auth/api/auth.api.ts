import { apiClient, endpoints, handleResponse } from '@services/api';
import type { LoginRequest, LoginResponse } from '@services/api/earn';
import { secureStorage } from '@services/storage/secureStorage';

export const authApi = {
  /** POST /auth/login { email, password } */
  async login(body: LoginRequest): Promise<LoginResponse> {
    return handleResponse(
      await apiClient.post<LoginResponse>(endpoints.auth.login, body),
    );
  },
  /** POST /auth/logout { refreshToken }: revokes this device's session. */
  async logout(): Promise<void> {
    const tokens = await secureStorage.getTokens();
    if (!tokens?.refreshToken) return;
    handleResponse(
      await apiClient.post(endpoints.auth.logout, {
        refreshToken: tokens.refreshToken,
      }),
    );
  },
};
