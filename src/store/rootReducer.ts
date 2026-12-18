import { combineReducers, type UnknownAction } from '@reduxjs/toolkit';
import { authReducer, logout } from '@features/auth';
import { preferencesReducer } from '@features/preferences';
import { earnApi } from '@services/api/earn';

/** One slice per feature, plus the RTK Query cache of the Build & Earn API. */
const appReducer = combineReducers({
  auth: authReducer,
  preferences: preferencesReducer,
  [earnApi.reducerPath]: earnApi.reducer,
});

export type AppReducerState = ReturnType<typeof appReducer>;

/** Slices that belong to the device, not the user — they survive logout. */
const KEEP_ON_LOGOUT = ['preferences'] as const;

/** Resets all user state (and the API cache) on logout. */
export const rootReducer = (
  state: AppReducerState | undefined,
  action: UnknownAction,
) => {
  if (logout.match(action)) {
    const fresh = appReducer(undefined, action);
    if (!state) return fresh;
    const kept = Object.fromEntries(
      KEEP_ON_LOGOUT.map(key => [key, state[key]]),
    );
    return { ...fresh, ...kept } as AppReducerState;
  }
  return appReducer(state, action);
};
