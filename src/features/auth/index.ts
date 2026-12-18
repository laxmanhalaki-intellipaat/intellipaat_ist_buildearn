// Public API of the auth feature.
export {
  authReducer,
  initialAuthState,
  loginSucceeded,
  logout,
  userUpdated,
} from './store/auth.slice';
export type { AuthState } from './store/auth.slice';
export { login, signOut } from './store/auth.thunks';
export type { LoginArgs } from './store/auth.thunks';
export {
  selectAuth,
  selectIsLoggedIn,
  selectUser,
} from './store/auth.selectors';
export { OnboardingScreen } from './screens/OnboardingScreen';
export { SignInScreen } from './screens/SignInScreen';
export type { User } from './models/auth.types';
