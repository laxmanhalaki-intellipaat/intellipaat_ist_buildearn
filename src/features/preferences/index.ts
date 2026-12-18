// Public API of the preferences feature (device settings, kept across logout).
export {
  onboardingFinished,
  preferencesReducer,
  selectOnboardingSeen,
  selectThemePreference,
  themePreferenceChanged,
} from './preferences.slice';
export type { PreferencesState, ThemePreference } from './preferences.slice';
