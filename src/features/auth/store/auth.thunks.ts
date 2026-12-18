import { createAsyncThunk } from '@reduxjs/toolkit';
import { ApiError, getErrorMessage } from '@services/api';
import { secureStorage } from '@services/storage/secureStorage';
import { createAppAsyncThunk } from '@store/createAppAsyncThunk';
import type { AppDispatch, RootState } from '@store/types';
import { logger } from '@utils/logger';
import { authApi } from '../api/auth.api';
import { loginSucceeded, logout } from './auth.slice';

export type LoginArgs = { email: string; password: string };

/**
 * Why a sign-in failed, so the screen can pick the message:
 * credentials: wrong email / password · connection: no network, timeout or
 * the server isn't responding (worth a Retry).
 */
export type LoginFailure = 'credentials' | 'connection';

function failureOf(e: unknown): LoginFailure {
  if (!(e instanceof ApiError)) return 'connection';
  return e.kind === 'unauthorized' ||
    e.kind === 'forbidden' ||
    e.kind === 'client' ||
    e.kind === 'notFound'
    ? 'credentials'
    : 'connection';
}

function loginErrorMessage(e: unknown): string {
  // A 401 here means wrong credentials, not an expired session.
  if (e instanceof ApiError && e.kind === 'unauthorized') {
    const data = e.data as { message?: unknown } | undefined;
    return typeof data?.message === 'string'
      ? data.message
      : 'Incorrect email or password.';
  }
  return getErrorMessage(e);
}

const createLoginThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: string;
  rejectedMeta: { reason: LoginFailure };
}>();

/** Sign in with the IST email and password; saves the tokens, opens the app. */
export const login = createLoginThunk(
  'auth/login',
  async ({ email, password }: LoginArgs, { dispatch, rejectWithValue }) => {
    try {
      const res = await authApi.login({
        email: email.trim().toLowerCase(),
        password,
      });
      await secureStorage.setTokens(
        { accessToken: res.accessToken, refreshToken: res.refreshToken },
        { persist: true },
      );
      dispatch(loginSucceeded({ user: res.user }));
      return res.user;
    } catch (e) {
      return rejectWithValue(loginErrorMessage(e), { reason: failureOf(e) });
    }
  },
);

/** How long Log out waits for the server before clearing the device anyway. */
export const LOGOUT_TIMEOUT_MS = 5000;

/** Me → Log out: tells the server, then always clears the device. */
export const signOut = createAppAsyncThunk(
  'auth/signOut',
  async (_: void, { dispatch }) => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      await Promise.race([
        authApi.logout(),
        new Promise<void>(resolve => {
          timer = setTimeout(resolve, LOGOUT_TIMEOUT_MS);
        }),
      ]);
    } catch (e) {
      logger.warn('[auth] logout API failed; clearing the device anyway', e);
    } finally {
      clearTimeout(timer);
    }
    dispatch(logout());
  },
);
