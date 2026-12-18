/**
 * IST Build & Earn API contract (camelCase JSON). The mock server
 * (./mock) answers with exactly these shapes; the real backend must too.
 */

export type Track = 'BUILD' | 'RUN';

/** Cover art of an opportunity card (gradient + icon). */
export type CoverKey =
  | 'web'
  | 'ai'
  | 'qa'
  | 'mobile'
  | 'sim'
  | 'research'
  | 'challenge'
  | 'sales';

/** Kind of RUN opportunity (BUILD is always 'project'). */
export type OpportunityKind = 'project' | 'programme' | 'challenge';

export type OpportunityStatus = 'Open' | 'Closing soon' | 'Full';

export type ApplicationStatus =
  | 'Applied'
  | 'Shortlisted'
  | 'Accepted'
  | 'Enrolled'
  | 'Not selected';

export type Opportunity = {
  id: string;
  track: Track;
  kind: OpportunityKind;
  category: string;
  cover: CoverKey;
  title: string;
  summary: string;
  /** "8 weeks" */
  duration: string;
  /** "Team of 3 to 4", "Individual", "Individual or team" */
  participation: string;
  /** team options are offered on Apply */
  teamAllowed: boolean;
  /** "20 Jan" */
  applyBy: string;
  status: OpportunityStatus;
  mentorName: string;
  saved: boolean;
  /** the student's application, if any */
  application: ApplicationStatus | null;
};

export type OpportunityDetail = Opportunity & {
  /** "BUILD Season 3", "Business Operator Lab" */
  programmeLabel: string;
  eligibility: string[];
  eligibilityNote: string;
  outcomes: string[];
  mentorRole: string;
};

export type ApplyMode = 'solo' | 'newTeam' | 'joinTeam' | 'matchMe';

export type ApplyRequest = {
  mode: ApplyMode;
  motivation: string;
  inviteCode?: string;
};

export type ApplyResult = {
  status: ApplicationStatus;
  /** "The programme team reviews applications after 20 Jan." */
  message: string;
};

export type Person = {
  name: string;
  initials: string;
  /** avatar colour (hex) */
  color: string;
  role: string;
};

/** "Your active work" card (a project or a simulation in progress). */
export type WorkItem = {
  id: string;
  track: Track;
  kind: 'project' | 'simulation';
  title: string;
  /** "Now: Working first version" */
  now: string;
  /** "Team", "Individual" */
  mode: string;
  done: number;
  total: number;
  /** "milestones", "tasks" */
  unit: string;
  badge: 'Just started' | 'In progress' | null;
  mentor: Person | null;
};

export type CompletedItem = {
  id: string;
  track: Track;
  title: string;
  /** "Individual · Finished 20 Nov" */
  subtitle: string;
  /** "Certificate earned" */
  outcome: string;
};

export type MyWork = { active: WorkItem[]; completed: CompletedItem[] };

export type NextStep =
  | {
      kind: 'submit';
      projectId: string;
      milestoneId: string;
      milestoneTitle: string;
      projectTitle: string;
      dueLabel: string;
      tasksDone: number;
      tasksTotal: number;
    }
  | {
      kind: 'waiting';
      projectId: string;
      milestoneTitle: string;
    }
  | { kind: 'explore' };

export type UpcomingItem = {
  id: string;
  day: string;
  month: string;
  title: string;
  subtitle: string;
  link: AppLink;
};

/** Where a row / notification opens (mapped to a screen by the app). */
export type AppLink =
  | { screen: 'project'; projectId: string; section?: ProjectSection }
  | { screen: 'simulation'; simulationId: string }
  | { screen: 'opportunity'; opportunityId: string }
  | { screen: 'reviews' }
  | { screen: 'rewards' }
  | { screen: 'passport' }
  | { screen: 'applications' }
  | { screen: 'build' }
  | { screen: 'run'; tab?: 'mine' | 'explore' | 'tracker' };

export type Home = {
  firstName: string;
  seasonLabel: string;
  nextStep: NextStep;
  active: WorkItem[];
  upcoming: UpcomingItem[];
  featured: Opportunity | null;
};

// ---------- project workspace ----------

export type ProjectSection =
  | 'overview'
  | 'tasks'
  | 'milestones'
  | 'team'
  | 'mentor';

export type TaskStatus =
  | 'To do'
  | 'In progress'
  | 'Waiting for review'
  | 'Done';
export type Priority = 'High' | 'Medium' | 'Low';

export type ProjectTask = {
  id: string;
  title: string;
  priority: Priority;
  due: string;
  status: TaskStatus;
};

export type MilestoneState = 'approved' | 'current' | 'review' | 'locked';

export type Milestone = {
  id: string;
  title: string;
  due: string;
  state: MilestoneState;
  /** one-line description of what to hand in */
  brief: string;
  feedback: string | null;
};

export type TeamMember = Person & { isMe: boolean };

export type Project = {
  id: string;
  track: Track;
  title: string;
  teamName: string;
  inviteCode: string;
  milestones: Milestone[];
  tasks: ProjectTask[];
  team: TeamMember[];
  mentor: Person;
  /** "Mon, 4:00 PM" */
  nextReview: string;
};

export type SubmitMilestoneRequest = {
  repoUrl: string;
  demoUrl?: string;
  fileName?: string;
};

// ---------- simulations ----------

export type SimTaskState = 'done' | 'current' | 'review' | 'locked';

export type SimTask = {
  id: string;
  index: number;
  title: string;
  /** what Start asks for */
  input: 'answer' | 'upload';
  /** prompt shown in the task sheet */
  prompt: string;
  state: SimTaskState;
  dueLabel: string | null;
};

export type FileItem = { id: string; name: string; size: string };

export type Submission = {
  id: string;
  taskIndex: number;
  taskTitle: string;
  /** file name, or "Answer: …" */
  content: string;
  status: 'Waiting for review' | 'Approved' | 'Completed';
};

export type SimulationState = 'not_started' | 'in_progress' | 'completed';

export type Simulation = {
  id: string;
  domain: string;
  title: string;
  summary: string;
  duration: string;
  level: string;
  state: SimulationState;
  tasksDone: number;
  tasksTotal: number;
};

export type SimulationDetail = Simulation & {
  /** "Simulation · Operations · Week 3 of 4" */
  weekLabel: string;
  brief: string;
  tasks: SimTask[];
  files: FileItem[];
  submissions: Submission[];
  mentor: Person | null;
  mentorNote: string | null;
  /** "Thu 19 Dec, 5 PM" */
  nextMeeting: string | null;
};

export type SubmitSimTaskRequest = { answer?: string; fileName?: string };

// ---------- sales tracker ----------

export const LEAD_STAGES = [
  'New contacts',
  'Checking the fit',
  'Exploring needs',
  'Offer shared',
  'Agreeing details',
  'Final result',
] as const;

export type Lead = {
  id: string;
  organisation: string;
  contact: string;
  /** index into LEAD_STAGES */
  stage: number;
  nextStep: string;
  result: 'Won' | 'Lost' | null;
  /** won leads are verified by the mentor */
  verified: boolean;
};

export type NewLeadRequest = { organisation: string; contact?: string };

// ---------- me ----------

export type Me = {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  email: string;
  programme: string;
  campus: string;
  role: string;
  points: number;
  verified: number;
  rank: number;
  applications: number;
  invites: number;
  unreadNotifications: number;
  unreadReviews: number;
};

export type ActionItem = { id: string; text: string; done: boolean };

export type Reviews = {
  next: {
    day: string;
    month: string;
    title: string;
    when: string;
    inLabel: string;
    meetingUrl: string;
  };
  last: {
    dateLabel: string;
    notes: string;
    acknowledged: boolean;
    actionItems: ActionItem[];
  };
  mentorName: string;
};

export type Achievement = {
  id: string;
  title: string;
  source: string;
  verifiedBy: string;
  date: string;
  track: Track;
  icon: 'research' | 'check' | 'chart' | 'bug' | 'award' | 'sales';
  color: string;
};

export type Certificate = { id: string; title: string; subtitle: string };
export type PendingItem = { id: string; title: string; subtitle: string };

export type Skill = {
  name: string;
  score: number | null;
  /** when not scored: "Waiting for mentor review", "Not assessed yet" */
  note: string | null;
};

export type Passport = {
  name: string;
  initials: string;
  programme: string;
  syncedAt: string;
  achievements: Achievement[];
  certificates: Certificate[];
  skills: Skill[];
  pending: PendingItem[];
  shareUrl: string;
};

export type RewardStage = 1 | 2 | 3 | 4;

export type Reward = {
  id: string;
  title: string;
  detail: string;
  stage: RewardStage;
  icon: 'flag' | 'award' | 'file' | 'gift';
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  initials: string;
  campus: string;
  points: number;
  isMe: boolean;
};

export type Leaderboard = { scope: string; entries: LeaderboardEntry[] };

export type AppNotification = {
  id: string;
  icon: 'msg' | 'users' | 'cal' | 'gift' | 'check' | 'send';
  tone: 'secondary' | 'primary' | 'warning' | 'success';
  text: string;
  time: string;
  read: boolean;
  link: AppLink;
};

export type Faq = { question: string; answer: string };

// ---------- auth ----------

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  initials: string;
};

export type LoginRequest = { email: string; password: string };

export type LoginResponse = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type ApiErrorBody = { code: string; message: string };
