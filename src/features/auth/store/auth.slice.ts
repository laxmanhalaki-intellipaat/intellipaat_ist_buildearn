import {
  createAction,
  createSlice,
  type PayloadAction,
} from '@reduxjs/toolkit';
import type { User } from '../models/auth.types';

export type AuthState = {
  user: User | null;
  isLoggedIn: boolean;
};

export const initialAuthState: AuthState = { user: null, isLoggedIn: false };

/** Dispatched by the login thunk (defined here to avoid a slice ↔ thunk cycle). */
export const loginSucceeded = createAction<{ user: User }>(
  'auth/loginSucceeded',
);

const authSlice = createSlice({
  name: 'auth',
  initialState: initialAuthState,
  reducers: {
    userUpdated(state, action: PayloadAction<User>) {
      state.user = action.payload;
    },
    /** Handled by rootReducer: resets every slice. Tokens are cleared in listenerMiddleware. */
    logout() {
      return initialAuthState;
    },
  },
  extraReducers: builder => {
    builder.addCase(loginSucceeded, (state, { payload }) => {
      state.user = payload.user;
      state.isLoggedIn = true;
    });
  },
});

export const { userUpdated, logout } = authSlice.actions;
export const authReducer = authSlice.reducer;
