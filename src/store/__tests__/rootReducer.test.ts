import { loginSucceeded, logout } from '@features/auth';
import { themePreferenceChanged } from '@features/preferences';
import { rootReducer } from '../rootReducer';

const user = {
  id: 'u1',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@ist.edu.in',
  initials: 'AS',
};
const init = () => rootReducer(undefined, { type: '@@INIT' });

describe('rootReducer', () => {
  it('starts a session', () => {
    const state = rootReducer(undefined, loginSucceeded({ user }));
    expect(state.auth).toMatchObject({ user, isLoggedIn: true });
  });

  it('resets user state on logout', () => {
    const loggedIn = rootReducer(undefined, loginSucceeded({ user }));
    expect(rootReducer(loggedIn, logout())).toEqual(init());
  });

  it('keeps device preferences on logout', () => {
    let state = rootReducer(undefined, loginSucceeded({ user }));
    state = rootReducer(state, themePreferenceChanged('dark'));
    const after = rootReducer(state, logout());
    expect(after.auth.isLoggedIn).toBe(false);
    expect(after.preferences.theme).toBe('dark');
  });
});
