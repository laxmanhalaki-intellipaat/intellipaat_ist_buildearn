import { DEMO_LOGIN } from '@config/constants';
import { featureFlags } from '@config/featureFlags';
import { login, signOut } from '@features/auth';
import { earnApi } from '@services/api/earn';
import { resetEarnMock } from '@services/api/earn/mock';
import { createTestStore } from '@test/createTestStore';

/** The demo journey end to end: real store, RTK Query, apiClient and the MSW-served mock. */
describe('Build & Earn flow (mock API)', () => {
  let stores: ReturnType<typeof createTestStore>[] = [];
  const newStore = () => {
    const s = createTestStore();
    stores.push(s);
    return s;
  };
  beforeEach(() => resetEarnMock());
  afterEach(() => {
    jest.restoreAllMocks();
    // clears RTK Query's cache-removal timers so nothing fires after teardown
    stores.forEach(s => s.dispatch(earnApi.util.resetApiState()));
    stores = [];
  });
  // RTK's auto-batching flushes on requestAnimationFrame (a timer under the RN
  // Jest preset): let the last frame run before the environment is torn down.
  afterAll(() => new Promise<void>(resolve => setTimeout(resolve, 50)));

  async function signedIn() {
    const store = newStore();
    const res = await store.dispatch(login(DEMO_LOGIN));
    expect(res.meta.requestStatus).toBe('fulfilled');
    return store;
  }

  it('rejects a wrong password', async () => {
    const store = newStore();
    const res = await store.dispatch(
      login({ email: DEMO_LOGIN.email, password: 'nope' }),
    );
    expect(res.meta.requestStatus).toBe('rejected');
    expect(store.getState().auth.isLoggedIn).toBe(false);
  });

  it('signs in, applies to a project and withdraws', async () => {
    const store = await signedIn();
    expect(store.getState().auth.user?.email).toBe(DEMO_LOGIN.email);

    const home = await store
      .dispatch(
        earnApi.endpoints.getHome.initiate(undefined, { subscribe: false }),
      )
      .unwrap();
    expect(home.firstName).toBe('Aarav');

    const short = await store.dispatch(
      earnApi.endpoints.apply.initiate({
        id: 'b1',
        mode: 'solo',
        motivation: 'too short',
      }),
    );
    expect('error' in short && short.error).toMatchObject({
      code: 'motivation_short',
    });

    const ok = await store
      .dispatch(
        earnApi.endpoints.apply.initiate({
          id: 'b1',
          mode: 'newTeam',
          motivation:
            'I build event apps for my college club and want to ship one.',
        }),
      )
      .unwrap();
    expect(ok.status).toBe('Applied');

    const apps = await store
      .dispatch(
        earnApi.endpoints.getApplications.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      )
      .unwrap();
    expect(apps.map(a => a.id)).toContain('b1');

    await store.dispatch(earnApi.endpoints.withdraw.initiate('b1')).unwrap();
    const after = await store
      .dispatch(
        earnApi.endpoints.getOpportunity.initiate('b1', {
          forceRefetch: true,
          subscribe: false,
        }),
      )
      .unwrap();
    expect(after.application).toBeFalsy();
  });

  it('submits a milestone and the mentor approves it after the review delay', async () => {
    const store = await signedIn();
    const before = await store
      .dispatch(
        earnApi.endpoints.getMe.initiate(undefined, { subscribe: false }),
      )
      .unwrap();

    const bad = await store.dispatch(
      earnApi.endpoints.submitMilestone.initiate({
        projectId: 'p1',
        milestoneId: 'm3',
        repoUrl: 'not a url',
      }),
    );
    expect('error' in bad).toBe(true);

    const project = await store
      .dispatch(
        earnApi.endpoints.submitMilestone.initiate({
          projectId: 'p1',
          milestoneId: 'm3',
          repoUrl: 'https://github.com/byte-builders/attendance',
        }),
      )
      .unwrap();
    expect(project.milestones.find(m => m.id === 'm3')?.state).toBe('review');

    // the "mentor" reviews once the delay has passed
    const t = Date.now() + featureFlags.mockReviewDelayMs + 1000;
    jest.spyOn(Date, 'now').mockReturnValue(t);
    const reviewed = await store
      .dispatch(
        earnApi.endpoints.getProject.initiate('p1', {
          forceRefetch: true,
          subscribe: false,
        }),
      )
      .unwrap();
    expect(reviewed.milestones.find(m => m.id === 'm3')?.state).toBe(
      'approved',
    );

    const me = await store
      .dispatch(
        earnApi.endpoints.getMe.initiate(undefined, {
          forceRefetch: true,
          subscribe: false,
        }),
      )
      .unwrap();
    expect(me.points).toBeGreaterThan(before.points);
  });

  it('moves a lead through the tracker and signs out', async () => {
    const store = await signedIn();
    const leads = await store
      .dispatch(
        earnApi.endpoints.getLeads.initiate(undefined, { subscribe: false }),
      )
      .unwrap();
    const open = leads.find(l => l.stage < 5 && !l.result);
    expect(open).toBeDefined();
    const moved = await store
      .dispatch(earnApi.endpoints.advanceLead.initiate(open!.id))
      .unwrap();
    expect(moved.stage).toBe(open!.stage + 1);

    await store.dispatch(signOut());
    expect(store.getState().auth.isLoggedIn).toBe(false);
  });
});
