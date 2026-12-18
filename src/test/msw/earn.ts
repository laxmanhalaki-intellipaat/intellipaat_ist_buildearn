import { http, HttpResponse } from 'msw';
import { env } from '@config/env';
import { resolveEarnMock } from '@services/api/earn/mock';

/**
 * Every Build & Earn API call in tests answers from the same stateful mock the
 * app uses in dev (services/api/earn/mock). Reset it with resetEarnMock().
 */
export const earnHandlers = [
  http.all(`${env.API_URL}/*`, async ({ request }) => {
    const url = new URL(request.url);
    const path =
      url.pathname.slice(new URL(env.API_URL).pathname.length) + url.search;
    const text = request.method === 'GET' ? '' : await request.text();
    const [status, body] = resolveEarnMock(
      request.method,
      path,
      text || undefined,
      request.headers.get('authorization') ?? undefined,
    );
    return body === undefined
      ? new HttpResponse(null, { status })
      : HttpResponse.json(body as never, { status });
  }),
];
