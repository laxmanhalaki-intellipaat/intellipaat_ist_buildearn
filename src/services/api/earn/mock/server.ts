import { featureFlags } from '@config/featureFlags';
import type {
  AppNotification,
  ApplyMode,
  ApplyRequest,
  Home,
  Leaderboard,
  Lead,
  Me,
  MyWork,
  NewLeadRequest,
  Opportunity,
  OpportunityDetail,
  Passport,
  Person,
  Project,
  ProjectTask,
  Reviews,
  Simulation,
  SimulationDetail,
  SimTask,
  SubmitMilestoneRequest,
  SubmitSimTaskRequest,
  Submission,
  Track,
  UpcomingItem,
  WorkItem,
} from '../types';
import { LEAD_STAGES } from '../types';
import { getDb, nextId, resetDb, saveDb, type MockDb } from './db';
import {
  COMPLETED_BUILD,
  COMPLETED_RUN,
  FAQ,
  LEADERBOARD_OTHERS,
  ME,
  MILESTONE_FEEDBACK,
  OPPORTUNITIES,
  PEOPLE,
  PROJECT,
  PROJECT_ID,
  SIM_MENTORS,
  SIMULATIONS,
  dateLabel,
  dayParts,
  type SeedOpportunity,
  type SeedSimulation,
} from './seed';

/**
 * In-app mock of the IST Build & Earn API. Stateful: what the student does
 * (apply, save, submit, move leads…) is kept in MMKV and shows up everywhere.
 * The "mentor" and "programme team" act after featureFlags.mockReviewDelayMs:
 * submissions get approved, applications shortlisted, wins verified — each
 * with a notification, points and Passport entries.
 */

export type MockReply = [status: number, body?: unknown];

type Ctx = {
  db: MockDb;
  params: Record<string, string>;
  query: URLSearchParams;
  body: Record<string, unknown>;
};

class MockHttpError extends Error {
  constructor(readonly status: number, readonly code: string, message: string) {
    super(message);
  }
}

const fail = (status: number, code: string, message: string): never => {
  throw new MockHttpError(status, code, message);
};

const now = () => Date.now();
const reviewDelay = () => featureFlags.mockReviewDelayMs;

// ---------- read models ----------

const findOpp = (id: string) =>
  OPPORTUNITIES.find(o => o.id === id) ??
  fail(404, 'not_found', 'This opportunity no longer exists.');

const findSim = (id: string) =>
  SIMULATIONS.find(s => s.id === id) ??
  fail(404, 'not_found', 'This simulation no longer exists.');

function toOpportunity(db: MockDb, o: SeedOpportunity): Opportunity {
  return {
    id: o.id,
    track: o.track,
    kind: o.kind,
    category: o.category,
    cover: o.cover,
    title: o.title,
    summary: o.summary,
    duration: o.duration,
    participation: o.participation,
    teamAllowed:
      !o.participation.startsWith('Individual') ||
      o.participation.includes('team'),
    applyBy: dateLabel(o.applyInDays),
    status: o.status,
    mentorName: o.mentorName,
    saved: db.saved.includes(o.id),
    application: db.applications[o.id]?.status ?? null,
  };
}

function toOpportunityDetail(
  db: MockDb,
  o: SeedOpportunity,
): OpportunityDetail {
  const build = o.track === 'BUILD';
  return {
    ...toOpportunity(db, o),
    programmeLabel: build ? 'BUILD Season 3' : 'Business Operator Lab',
    eligibility: [
      'IST student in Year 1 to 4',
      'Open to all IST campuses',
      `You can join 1 more ${o.track} ${build ? 'project' : 'programme'}`,
    ],
    eligibilityNote: build
      ? 'No coding test or skill gate needed.'
      : 'No business experience needed.',
    outcomes: build
      ? [
          'A working product for IST students',
          'Weekly tasks with your team',
          'A demo on Demo Day',
        ]
      : [
          'Read the scenario and sample data',
          'Complete weekly tasks',
          'Present your recommendation',
        ],
    mentorRole:
      o.mentorName === 'Jury panel'
        ? 'Industry jury'
        : build
        ? 'IST Product team'
        : 'Business mentor',
  };
}

function simTasks(db: MockDb, s: SeedSimulation): SimTask[] {
  const p = db.sims[s.id];
  const done = p?.done ?? 0;
  return s.tasks.map((t, i) => ({
    id: `${s.id}_t${i}`,
    index: i,
    title: t.title,
    input: t.input,
    prompt: t.prompt,
    state: !p
      ? 'locked'
      : i < done
      ? 'done'
      : i === done
      ? p.review?.index === i
        ? 'review'
        : 'current'
      : 'locked',
    dueLabel: p && i === done ? dateLabel(5) : null,
  }));
}

function toSimulation(db: MockDb, s: SeedSimulation): Simulation {
  const p = db.sims[s.id];
  return {
    id: s.id,
    domain: s.domain,
    title: s.title,
    summary: s.summary,
    duration: s.duration,
    level: s.level,
    state: !p
      ? 'not_started'
      : p.done >= s.tasks.length
      ? 'completed'
      : 'in_progress',
    tasksDone: p?.done ?? 0,
    tasksTotal: s.tasks.length,
  };
}

/** The mentor is assigned once task 1 is done (always for the seeded s1). */
function simMentor(db: MockDb, s: SeedSimulation): Person | null {
  const p = db.sims[s.id];
  if (!p || (s.id !== 's1' && p.done < 1)) return null;
  return SIM_MENTORS[s.domain] ?? PEOPLE.vikram;
}

function toSimulationDetail(db: MockDb, s: SeedSimulation): SimulationDetail {
  const p = db.sims[s.id];
  const base = toSimulation(db, s);
  const mentor = simMentor(db, s);
  const submissions: Submission[] = [];
  if (p?.review) {
    submissions.push({
      id: `${s.id}_sub${p.review.index}`,
      taskIndex: p.review.index + 1,
      taskTitle: s.tasks[p.review.index].title,
      content: p.review.content,
      status: 'Waiting for review',
    });
  }
  for (let i = (p?.done ?? 0) - 1; i >= 0; i--) {
    const content = p?.handedIn[i] ?? '';
    submissions.push({
      id: `${s.id}_sub${i}`,
      taskIndex: i + 1,
      taskTitle: s.tasks[i].title,
      content,
      status: content.startsWith('Answer') ? 'Completed' : 'Approved',
    });
  }
  const week = Math.min((p?.done ?? 0) + 1, s.tasks.length);
  return {
    ...base,
    weekLabel:
      s.id === 's1'
        ? `Simulation · ${s.domain} · Week 3 of 4`
        : `Simulation · ${s.domain} · Week ${week}`,
    brief: s.brief,
    tasks: simTasks(db, s),
    files: s.files,
    submissions,
    mentor,
    mentorNote: !mentor
      ? null
      : s.id === 's1'
      ? 'Good use of the sales data. Start with the one number that matters most before showing all the charts.'
      : 'Nice work on task 1. For task 2, start with the one number that tells you the most.',
    nextMeeting: mentor ? `${dayParts(2).weekday} ${dateLabel(2)}, 5 PM` : null,
  };
}

function toProject(db: MockDb): Project {
  return {
    id: PROJECT_ID,
    track: 'BUILD',
    title: PROJECT.title,
    teamName: PROJECT.teamName,
    inviteCode: PROJECT.inviteCode,
    milestones: db.milestones,
    tasks: db.tasks,
    team: PROJECT.team,
    mentor: PROJECT.mentor,
    nextReview: `${dayParts(3).weekday}, 4:00 PM`,
  };
}

function projectWork(db: MockDb): WorkItem {
  const approved = db.milestones.filter(m => m.state === 'approved').length;
  const now_ = db.milestones.find(
    m => m.state === 'current' || m.state === 'review',
  );
  return {
    id: PROJECT_ID,
    track: 'BUILD',
    kind: 'project',
    title: PROJECT.title,
    now: now_ ? `Now: ${now_.title}` : 'All milestones approved',
    mode: 'Team',
    done: approved,
    total: db.milestones.length,
    unit: 'milestones',
    badge: null,
    mentor: PROJECT.mentor,
  };
}

function simWork(db: MockDb, s: SeedSimulation): WorkItem {
  const p = db.sims[s.id];
  const done = p?.done ?? 0;
  const current = s.tasks[Math.min(done, s.tasks.length - 1)];
  return {
    id: s.id,
    track: 'RUN',
    kind: 'simulation',
    title: s.title,
    now: `Now: ${current.title}`,
    mode: 'Individual',
    done,
    total: s.tasks.length,
    unit: 'tasks',
    badge: p?.fresh ? 'Just started' : 'In progress',
    mentor: simMentor(db, s),
  };
}

const activeSims = (db: MockDb) =>
  SIMULATIONS.filter(s => db.sims[s.id] && db.sims[s.id].done < s.tasks.length);

function myWork(db: MockDb, track: Track): MyWork {
  if (track === 'BUILD') {
    return { active: [projectWork(db)], completed: COMPLETED_BUILD() };
  }
  const finished = SIMULATIONS.filter(
    s => db.sims[s.id] && db.sims[s.id].done >= s.tasks.length,
  ).map(s => ({
    id: `done_${s.id}`,
    track: 'RUN' as const,
    title: s.title,
    subtitle: 'Simulation · Finished just now',
    outcome: 'Certificate earned',
  }));
  return {
    active: activeSims(db).map(s => simWork(db, s)),
    completed: [...finished, ...COMPLETED_RUN()],
  };
}

function home(db: MockDb): Home {
  const current = db.milestones.find(m => m.state === 'current');
  const inReview = db.milestones.find(m => m.state === 'review');
  const tasksDone = db.tasks.filter(t => t.status === 'Done').length;
  const upcoming: UpcomingItem[] = [];
  const due = current ?? inReview;
  if (due) {
    const offset = db.milestones.indexOf(due) === 2 ? 3 : 14;
    upcoming.push({
      id: 'u_ms',
      ...dayParts(offset),
      title: `${current ? 'Submit' : 'In review'}: ${due.title}`,
      subtitle: PROJECT.title,
      link: { screen: 'project', projectId: PROJECT_ID, section: 'milestones' },
    });
  }
  upcoming.push({
    id: 'u_review',
    ...dayParts(3),
    title: `Weekly review with ${PEOPLE.priya.name.split(' ')[0]}`,
    subtitle: '4:00 PM · Google Meet',
    link: { screen: 'reviews' },
  });
  for (const s of activeSims(db).slice(0, 2)) {
    upcoming.push({
      id: `u_${s.id}`,
      ...dayParts(5),
      title: `Simulation task ${(db.sims[s.id]?.done ?? 0) + 1} due`,
      subtitle: s.title,
      link: { screen: 'simulation', simulationId: s.id },
    });
  }
  upcoming.push({
    id: 'u_demo',
    ...dayParts(30),
    title: 'Demo Day',
    subtitle: 'BUILD Season 3',
    link: { screen: 'build' },
  });
  const featured = OPPORTUNITIES.find(
    o => o.track === 'BUILD' && o.status === 'Open' && !db.applications[o.id],
  );
  return {
    firstName: ME.firstName,
    seasonLabel: 'BUILD Season 3 · Business Operator Lab',
    nextStep: current
      ? {
          kind: 'submit',
          projectId: PROJECT_ID,
          milestoneId: current.id,
          milestoneTitle: current.title,
          projectTitle: PROJECT.title,
          dueLabel: current.due,
          tasksDone,
          tasksTotal: db.tasks.length,
        }
      : inReview
      ? {
          kind: 'waiting',
          projectId: PROJECT_ID,
          milestoneTitle: inReview.title,
        }
      : { kind: 'explore' },
    active: [projectWork(db), ...activeSims(db).map(s => simWork(db, s))],
    upcoming,
    featured: featured ? toOpportunity(db, featured) : null,
  };
}

const myPoints = (db: MockDb) => ME.basePoints + db.bonusPoints;

function leaderboard(db: MockDb): Leaderboard {
  const rows = [
    ...LEADERBOARD_OTHERS.map(r => ({ ...r, isMe: false })),
    {
      name: ME.name,
      initials: ME.initials,
      campus: ME.campus,
      points: myPoints(db),
      isMe: true,
    },
  ].sort((a, b) => b.points - a.points);
  return {
    scope:
      'BUILD Season 3 · Points from approved milestones and verified results',
    entries: rows.map((r, i) => ({ ...r, rank: i + 1 })),
  };
}

function me(db: MockDb): Me {
  const rank = leaderboard(db).entries.find(e => e.isMe)?.rank ?? 0;
  return {
    id: ME.id,
    name: ME.name,
    firstName: ME.firstName,
    initials: ME.initials,
    email: ME.email,
    programme: ME.programme,
    campus: ME.campus,
    role: ME.role,
    points: myPoints(db),
    verified: db.achievements.length,
    rank,
    applications: Object.keys(db.applications).length,
    invites: 1,
    unreadNotifications: db.notifications.filter(n => !n.read).length,
    unreadReviews: db.reviewAcknowledged ? 0 : 1,
  };
}

function passport(db: MockDb): Passport {
  const pending = [];
  if (db.skills.find(s => s.name === 'Negotiation')?.score == null) {
    pending.push({
      id: 'pd_neg',
      title: 'Negotiation',
      subtitle: 'Sales Sprint evidence · Vikram Desai',
    });
  }
  for (const m of db.milestones.filter(x => x.state === 'review')) {
    pending.push({
      id: `pd_${m.id}`,
      title: `Milestone: ${m.title}`,
      subtitle: `${PROJECT.title} · ${PEOPLE.priya.name}`,
    });
  }
  for (const s of SIMULATIONS.filter(x => db.sims[x.id]?.review)) {
    const r = db.sims[s.id].review!;
    pending.push({
      id: `pd_${s.id}`,
      title: s.tasks[r.index].title,
      subtitle: `${s.title} · ${simMentor(db, s)?.name ?? 'Mentor'}`,
    });
  }
  return {
    name: ME.name,
    initials: ME.initials,
    programme: ME.programme,
    syncedAt: 'Synced today',
    achievements: db.achievements,
    certificates: db.certificates,
    skills: db.skills,
    pending,
    shareUrl: 'https://ist.example/passport/aarav-sharma',
  };
}

function reviews(db: MockDb): Reviews {
  const next = dayParts(3);
  return {
    next: {
      day: next.day,
      month: next.month,
      title: 'Weekly review',
      when: `${next.weekday} · 4:00 PM · with ${PEOPLE.priya.name}`,
      inLabel: 'In 3 days',
      meetingUrl: 'https://meet.google.com/ist-byte-review',
    },
    last: {
      dateLabel: dateLabel(-4),
      notes:
        'Wireframes approved. Good team coordination. SSO access is pending, keep using the development login.',
      acknowledged: db.reviewAcknowledged,
      actionItems: db.actionItems,
    },
    mentorName: PEOPLE.priya.name,
  };
}

// ---------- the mentor / programme team (time-based) ----------

function notify(db: MockDb, n: Omit<AppNotification, 'id' | 'read' | 'time'>) {
  db.notifications.unshift({
    ...n,
    id: nextId('n'),
    read: false,
    time: 'Just now',
  });
}

/** Everything the "other side" does once the review delay has passed. */
function runReviews(db: MockDb) {
  const due = (at: number) => at + reviewDelay() <= now();
  let changed = false;

  // milestones
  db.milestones.forEach((m, i) => {
    const at = db.milestoneSubmittedAt[m.id];
    if (m.state !== 'review' || at == null || !due(at)) return;
    m.state = 'approved';
    m.feedback = MILESTONE_FEEDBACK[m.id] ?? 'Approved. Nice work.';
    const next = db.milestones[i + 1];
    if (next && next.state === 'locked') next.state = 'current';
    db.bonusPoints += 100;
    db.achievements.unshift({
      id: nextId('a'),
      title: `Milestone: ${m.title}`,
      source: PROJECT.title,
      verifiedBy: PEOPLE.priya.name,
      date: dateLabel(0),
      track: 'BUILD',
      icon: 'check',
      color: '#2F6BFF',
    });
    db.certificates.unshift({
      id: nextId('c'),
      title: `Milestone ${i + 1}: ${m.title}`,
      subtitle: `${PROJECT.title} · ${dateLabel(0)}`,
    });
    db.rewards.unshift({
      id: nextId('w'),
      title: `Milestone ${i + 1} completed`,
      detail: 'Certificate + 100 points',
      stage: 2,
      icon: 'flag',
    });
    notify(db, {
      icon: 'check',
      tone: 'success',
      text: `Priya approved "${m.title}". +100 points`,
      link: { screen: 'project', projectId: PROJECT_ID, section: 'milestones' },
    });
    changed = true;
  });

  // simulation tasks
  for (const s of SIMULATIONS) {
    const p = db.sims[s.id];
    if (!p?.review || !due(p.review.submittedAt)) continue;
    p.handedIn[p.review.index] = p.review.content;
    p.done = p.review.index + 1;
    p.review = null;
    db.bonusPoints += 50;
    const mentor = simMentor(db, s)?.name.split(' ')[0] ?? 'Your mentor';
    if (p.done >= s.tasks.length) {
      db.bonusPoints += 100;
      db.certificates.unshift({
        id: nextId('c'),
        title: s.title,
        subtitle: `Simulation · ${dateLabel(0)}`,
      });
      db.achievements.unshift({
        id: nextId('a'),
        title: `${s.domain} simulation`,
        source: s.title,
        verifiedBy: simMentor(db, s)?.name ?? 'Mentor',
        date: dateLabel(0),
        track: 'RUN',
        icon: 'award',
        color: '#0E9F8F',
      });
      notify(db, {
        icon: 'gift',
        tone: 'success',
        text: `You finished ${s.title}. Certificate added to your Passport`,
        link: { screen: 'passport' },
      });
    } else {
      notify(db, {
        icon: 'check',
        tone: 'success',
        text: `${mentor} approved task ${p.done} of ${s.title}. +50 points`,
        link: { screen: 'simulation', simulationId: s.id },
      });
    }
    changed = true;
  }

  // applications
  for (const [id, a] of Object.entries(db.applications)) {
    if (!a.pending || a.status !== 'Applied' || !due(a.at)) continue;
    a.status = 'Shortlisted';
    a.pending = false;
    const o = OPPORTUNITIES.find(x => x.id === id);
    notify(db, {
      icon: 'send',
      tone: 'primary',
      text: `You are shortlisted for ${o?.title ?? 'a programme'}`,
      link: { screen: 'opportunity', opportunityId: id },
    });
    changed = true;
  }

  // won leads
  for (const l of db.leads) {
    const at = db.leadWonAt[l.id];
    if (l.result !== 'Won' || l.verified || at == null || !due(at)) continue;
    l.verified = true;
    l.nextStep = 'Won · verified';
    db.bonusPoints += 75;
    const neg = db.skills.find(s => s.name === 'Negotiation');
    if (neg && neg.score == null) {
      neg.score = 68;
      neg.note = null;
    }
    notify(db, {
      icon: 'check',
      tone: 'success',
      text: `Vikram verified your win with ${l.organisation}. +75 points`,
      link: { screen: 'run', tab: 'tracker' },
    });
    changed = true;
  }
  return changed;
}

// ---------- routes ----------

type Handler = (ctx: Ctx) => MockReply;
type Route = [
  method: string,
  pattern: RegExp,
  keys: string[],
  handler: Handler,
];

const routes: Route[] = [];
function on(method: string, path: string, handler: Handler) {
  const keys: string[] = [];
  const pattern = new RegExp(
    `^${path.replace(/:(\w+)/g, (_, k: string) => {
      keys.push(k);
      return '([^/]+)';
    })}$`,
  );
  routes.push([method.toUpperCase(), pattern, keys, handler]);
}

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const ok = (body?: unknown): MockReply => [200, body];

// auth (no token needed)
on('POST', '/auth/login', ({ body }) => {
  const email = str(body.email).toLowerCase();
  const password = typeof body.password === 'string' ? body.password : '';
  if (email !== ME.email || password !== 'Student@123') {
    fail(401, 'invalid_credentials', 'Incorrect email or password.');
  }
  return ok({
    accessToken: `mock-access-${now()}`,
    refreshToken: `mock-refresh-${now()}`,
    user: { id: ME.id, name: ME.name, email: ME.email, initials: ME.initials },
  });
});
on('POST', '/auth/refresh', () =>
  ok({
    accessToken: `mock-access-${now()}`,
    refreshToken: `mock-refresh-${now()}`,
  }),
);
on('POST', '/auth/logout', () => [204]);

on('GET', '/me', ({ db }) => ok(me(db)));
on('GET', '/home', ({ db }) => ok(home(db)));

// opportunities
on('GET', '/opportunities', ({ db, query }) => {
  const track = query.get('track');
  const kind = query.get('kind');
  const saved = query.get('saved') === 'true';
  return ok(
    OPPORTUNITIES.filter(
      o =>
        (!track || o.track === track) &&
        (!kind || o.kind === kind) &&
        (!saved || db.saved.includes(o.id)),
    ).map(o => toOpportunity(db, o)),
  );
});
on('GET', '/opportunities/:id', ({ db, params }) =>
  ok(toOpportunityDetail(db, findOpp(params.id))),
);
on('POST', '/opportunities/:id/save', ({ db, params }) => {
  findOpp(params.id);
  const i = db.saved.indexOf(params.id);
  if (i >= 0) db.saved.splice(i, 1);
  else db.saved.push(params.id);
  return ok({ saved: i < 0 });
});
on('POST', '/opportunities/:id/apply', ({ db, params, body }) => {
  const o = findOpp(params.id);
  const req = body as Partial<ApplyRequest>;
  if (o.status === 'Full') {
    fail(
      409,
      'full',
      'This project is full. Save it and we will tell you if a place opens.',
    );
  }
  if (db.applications[o.id]) {
    fail(409, 'already_applied', 'You have already applied to this.');
  }
  const modes: ApplyMode[] = ['solo', 'newTeam', 'joinTeam', 'matchMe'];
  if (!req.mode || !modes.includes(req.mode)) {
    fail(422, 'invalid_mode', 'Choose how you want to take part.');
  }
  if (str(req.motivation).length < 20) {
    fail(422, 'motivation_short', 'Please write at least 20 characters.');
  }
  if (
    req.mode === 'joinTeam' &&
    !/^[A-Z]{4}-[A-Z0-9]{4}$/.test(str(req.inviteCode).toUpperCase())
  ) {
    fail(
      422,
      'invalid_code',
      'That invite code was not found. It looks like BYTE-7K2Q.',
    );
  }
  db.applications[o.id] = { status: 'Applied', at: now(), pending: true };
  return ok({
    status: 'Applied',
    message: `The programme team reviews applications after ${dateLabel(
      o.applyInDays,
    )}. We will notify you.`,
  });
});
on('DELETE', '/opportunities/:id/application', ({ db, params }) => {
  const a = db.applications[params.id];
  if (!a) fail(404, 'not_found', 'There is no application to withdraw.');
  if (a.status === 'Accepted' || a.status === 'Enrolled') {
    fail(
      409,
      'locked',
      'You are already in. Ask your programme team to leave.',
    );
  }
  delete db.applications[params.id];
  return [204];
});
on('GET', '/applications', ({ db }) =>
  ok(
    OPPORTUNITIES.filter(o => db.applications[o.id])
      .sort((a, b) => db.applications[b.id].at - db.applications[a.id].at)
      .map(o => toOpportunity(db, o)),
  ),
);
on('GET', '/my-work', ({ db, query }) =>
  ok(myWork(db, query.get('track') === 'RUN' ? 'RUN' : 'BUILD')),
);

// project workspace
const checkProject = (id: string) =>
  id === PROJECT_ID || fail(404, 'not_found', 'Project not found.');

on('GET', '/projects/:id', ({ db, params }) => {
  checkProject(params.id);
  return ok(toProject(db));
});
on('PATCH', '/projects/:id/tasks/:taskId', ({ db, params, body }) => {
  checkProject(params.id);
  const t = db.tasks.find(x => x.id === params.taskId);
  if (!t) fail(404, 'not_found', 'Task not found.');
  const statuses: ProjectTask['status'][] = [
    'To do',
    'In progress',
    'Waiting for review',
    'Done',
  ];
  const status = body.status as ProjectTask['status'];
  if (!statuses.includes(status))
    fail(422, 'invalid_status', 'Unknown status.');
  t!.status = status;
  return ok(toProject(db));
});
on('POST', '/projects/:id/milestones/:mid/submit', ({ db, params, body }) => {
  checkProject(params.id);
  const m = db.milestones.find(x => x.id === params.mid);
  if (!m) fail(404, 'not_found', 'Milestone not found.');
  if (m!.state !== 'current') {
    fail(409, 'not_open', 'This milestone is not open for submission.');
  }
  const req = body as Partial<SubmitMilestoneRequest>;
  if (!/^https:\/\/github\.com\/.+/.test(str(req.repoUrl))) {
    fail(
      422,
      'invalid_repo',
      'Add a link that starts with https://github.com/',
    );
  }
  const demo = str(req.demoUrl);
  if (demo && !/^https?:\/\/.+/.test(demo)) {
    fail(422, 'invalid_demo', 'The demo link must start with https://');
  }
  m!.state = 'review';
  db.milestoneSubmittedAt[m!.id] = now();
  return ok(toProject(db));
});

// simulations
on('GET', '/simulations', ({ db }) =>
  ok(SIMULATIONS.map(s => toSimulation(db, s))),
);
on('GET', '/simulations/:id', ({ db, params }) => {
  const s = findSim(params.id);
  const detail = toSimulationDetail(db, s);
  // opening it once clears "Just started"
  if (db.sims[s.id]?.fresh) db.sims[s.id].fresh = false;
  return ok(detail);
});
on('POST', '/simulations/:id/start', ({ db, params }) => {
  const s = findSim(params.id);
  if (db.sims[s.id])
    fail(409, 'started', 'You have already started this simulation.');
  db.sims[s.id] = {
    startedAt: now(),
    done: 0,
    review: null,
    handedIn: {},
    fresh: true,
  };
  return ok(toSimulationDetail(db, s));
});
on('POST', '/simulations/:id/tasks/:taskId/submit', ({ db, params, body }) => {
  const s = findSim(params.id);
  const p =
    db.sims[s.id] ?? fail(409, 'not_started', 'Start the simulation first.');
  const index = Number(params.taskId.split('_t')[1]);
  const task = s.tasks[index];
  if (!task || index !== p.done || p.review) {
    fail(409, 'not_open', 'This task is not open yet.');
  }
  const req = body as SubmitSimTaskRequest;
  if (task.input === 'answer') {
    const answer = str(req.answer);
    if (answer.length < 15)
      fail(422, 'answer_short', 'Please write at least 15 characters.');
    p.handedIn[index] = `Answer: ${answer}`;
    p.done = index + 1;
  } else {
    const file = str(req.fileName);
    if (!file) fail(422, 'no_file', 'Upload your file first.');
    p.review = { index, submittedAt: now(), content: file };
  }
  return ok(toSimulationDetail(db, s));
});

// sales tracker
const findLead = (db: MockDb, id: string) =>
  db.leads.find(l => l.id === id) ?? fail(404, 'not_found', 'Lead not found.');

on('GET', '/leads', ({ db }) => ok(db.leads));
on('POST', '/leads', ({ db, body }) => {
  const req = body as Partial<NewLeadRequest>;
  const organisation = str(req.organisation);
  if (!organisation) fail(422, 'no_name', 'Add the organisation name.');
  const lead: Lead = {
    id: nextId('l'),
    organisation,
    contact: str(req.contact) || 'Contact not added',
    stage: 0,
    nextStep: 'Plan first contact',
    result: null,
    verified: false,
  };
  db.leads.unshift(lead);
  return ok(lead);
});
on('POST', '/leads/:id/advance', ({ db, params }) => {
  const l = findLead(db, params.id);
  if (l.stage >= LEAD_STAGES.length - 1)
    fail(409, 'closed', 'This lead is already closed.');
  l.stage += 1;
  if (l.stage === LEAD_STAGES.length - 1) {
    l.result = 'Won';
    l.nextStep = 'Waiting for mentor to verify';
    db.leadWonAt[l.id] = now();
  } else {
    l.nextStep = 'Next step to plan';
  }
  return ok(l);
});
on('POST', '/leads/:id/lost', ({ db, params }) => {
  const l = findLead(db, params.id);
  if (l.result) fail(409, 'closed', 'This lead is already closed.');
  l.stage = LEAD_STAGES.length - 1;
  l.result = 'Lost';
  l.nextStep = 'Reason recorded';
  return ok(l);
});

// reviews
on('GET', '/reviews', ({ db }) => ok(reviews(db)));
on('POST', '/reviews/action-items/:id/toggle', ({ db, params }) => {
  const a = db.actionItems.find(x => x.id === params.id);
  if (!a) fail(404, 'not_found', 'Action item not found.');
  a!.done = !a!.done;
  return ok(reviews(db));
});
on('POST', '/reviews/acknowledge', ({ db }) => {
  db.reviewAcknowledged = true;
  return ok(reviews(db));
});
on('POST', '/reviews/blockers', ({ db, body }) => {
  const text = str(body.text);
  if (text.length < 5) fail(422, 'too_short', 'Describe the blocker first.');
  db.blockers.push(text);
  return [204];
});

// growth
on('GET', '/passport', ({ db }) => ok(passport(db)));
on('GET', '/skills', ({ db }) => ok(db.skills));
on('GET', '/rewards', ({ db }) => ok(db.rewards));
on('GET', '/leaderboard', ({ db }) => ok(leaderboard(db)));
on('GET', '/notifications', ({ db }) => ok(db.notifications));
on('POST', '/notifications/read-all', ({ db }) => {
  db.notifications.forEach(n => (n.read = true));
  return [204];
});
on('GET', '/faq', ({ query }) => {
  const track = query.get('track') === 'RUN' ? 'RUN' : 'BUILD';
  return ok([...FAQ[track], ...FAQ.General]);
});

// files (the picker is simulated: the name comes from the app)
on('POST', '/uploads', ({ body }) => {
  const name = str(body.name) || 'upload.pdf';
  return ok({ id: nextId('f'), name, size: '1.2 MB' });
});

on('POST', '/mock/reset', () => {
  resetDb();
  return [204];
});

/** Answers one request. Unknown routes → 404 (never the network). */
export function resolveEarnMock(
  method: string,
  url: string,
  data: unknown,
  authorization?: string,
): MockReply {
  const [rawPath, search = ''] = url.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const query = new URLSearchParams(search);
  let body: Record<string, unknown> = {};
  if (typeof data === 'string' && data) {
    try {
      body = JSON.parse(data) as Record<string, unknown>;
    } catch {
      body = {};
    }
  } else if (data && typeof data === 'object') {
    body = data as Record<string, unknown>;
  }

  const m = method.toUpperCase();
  for (const [rm, pattern, keys, handler] of routes) {
    if (rm !== m) continue;
    const match = pattern.exec(path);
    if (!match) continue;
    if (!path.startsWith('/auth/') && !authorization?.startsWith('Bearer ')) {
      return [401, { code: 'unauthorized', message: 'Please sign in again.' }];
    }
    const params = Object.fromEntries(
      keys.map((k, i) => [k, decodeURIComponent(match[i + 1])]),
    );
    const db = getDb();
    try {
      runReviews(db);
      const reply = handler({ db, params, query, body });
      saveDb();
      return reply;
    } catch (e) {
      saveDb();
      if (e instanceof MockHttpError) {
        return [e.status, { code: e.code, message: e.message }];
      }
      throw e;
    }
  }
  return [404, { code: 'mock_no_route', message: `No mock for ${m} ${path}` }];
}

/** Test helper: back to the sample data. */
export function resetEarnMock() {
  resetDb();
}
