import MockAdapter from 'axios-mock-adapter';
import { appStatusIstRoutes } from '@features/appStatus/__mocks__/appStatus.mockApi';
import { apiClient, istClient } from '@services/api';
import { resolveEarnMock } from '@services/api/earn/mock';
import { resolveIstMock } from '@services/api/ist/istMock';
import { logger } from '@utils/logger';

/**
 * USE_MOCK_API=true (the default until the backend exists): the Build & Earn
 * API answers from a stateful in-app mock (services/api/earn/mock) through the
 * real client, so interceptors and RTK Query all run. State persists in MMKV;
 * Me → Reset demo data restores the seed. Unknown routes pass through.
 * Demo login: aarav.sharma@ist.edu.in / Student@123.
 */
export function enableMockApi() {
  const mock = new MockAdapter(apiClient.axiosInstance, {
    delayResponse: 400,
    onNoMatch: 'passthrough',
  });
  mock.onAny().reply(config => {
    const url = `${config.url ?? ''}${
      config.params ? `?${new URLSearchParams(config.params).toString()}` : ''
    }`;
    const reply = resolveEarnMock(
      config.method ?? 'get',
      url,
      config.data,
      config.headers?.Authorization as string | undefined,
    );
    return (
      reply ?? [404, { code: 'mock_no_route', message: `No mock for ${url}` }]
    );
  });

  // Legacy IST mobile API: only the public app-status call is left
  const istMock = new MockAdapter(istClient.axiosInstance, {
    delayResponse: 400,
  });
  istMock
    .onPost()
    .reply(config =>
      resolveIstMock(appStatusIstRoutes, config.url ?? '', config.data),
    );

  logger.debug(
    '[api] mock API enabled — set USE_MOCK_API=false in .env to use the real server',
  );
  return mock;
}
