import type { RequestHandler } from 'msw';
import { appStatusHandlers } from '@features/appStatus/__mocks__/appStatus.handlers';
import { earnHandlers } from './earn';

/** Default handlers for every test. Override per test with server.use(...). */
export const handlers: RequestHandler[] = [
  ...earnHandlers,
  ...appStatusHandlers,
];
