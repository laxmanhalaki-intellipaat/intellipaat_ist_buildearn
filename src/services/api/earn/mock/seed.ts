import dayjs from 'dayjs';
import type {
  Achievement,
  ApplicationStatus,
  AppNotification,
  CompletedItem,
  CoverKey,
  Faq,
  FileItem,
  Lead,
  Milestone,
  OpportunityKind,
  OpportunityStatus,
  Person,
  ProjectTask,
  Reward,
  Skill,
  Track,
} from '../types';

/** Sample data for the mock server (from the IST Build & Earn prototype). */

/** "14 Dec", N days from now (negative: in the past). */
export const dateLabel = (days: number) =>
  dayjs().add(days, 'day').format('D MMM');
export const dayParts = (days: number) => {
  const d = dayjs().add(days, 'day');
  return {
    day: d.format('D'),
    month: d.format('MMM'),
    weekday: d.format('ddd'),
  };
};

export const ME = {
  id: 'u_aarav',
  name: 'Aarav Sharma',
  firstName: 'Aarav',
  initials: 'AS',
  email: 'aarav.sharma@ist.edu.in',
  programme: 'B.Tech CSE · IST Bengaluru',
  campus: 'IST Bengaluru',
  role: 'Student',
  basePoints: 945,
};

export const PEOPLE = {
  priya: {
    name: 'Priya Nair',
    initials: 'PN',
    color: '#0E9F8F',
    role: 'Senior Frontend Engineer, IST Product',
  },
  vikram: {
    name: 'Vikram Desai',
    initials: 'VD',
    color: '#0E9F8F',
    role: 'Business Mentor, IST',
  },
} satisfies Record<string, Person>;

/** Mentor per simulation domain. */
export const SIM_MENTORS: Record<string, Person> = {
  Sales: {
    name: 'Arjun Kapoor',
    initials: 'AK',
    color: '#2F6BFF',
    role: 'Sales Manager, EdTech',
  },
  Marketing: {
    name: 'Meera Kulkarni',
    initials: 'MK',
    color: '#EC4899',
    role: 'Brand Marketing Lead',
  },
  'Customer success': {
    name: 'Ritu Sharma',
    initials: 'RS',
    color: '#7C5CFF',
    role: 'Customer Success Lead',
  },
  Logistics: {
    name: 'Sanjay Rao',
    initials: 'SR',
    color: '#F59E0B',
    role: 'Operations Manager',
  },
  HR: {
    name: 'Neha Joshi',
    initials: 'NJ',
    color: '#DD672A',
    role: 'Talent Partner',
  },
  Operations: PEOPLE.vikram,
};

export type SeedOpportunity = {
  id: string;
  track: Track;
  kind: OpportunityKind;
  category: string;
  cover: CoverKey;
  title: string;
  summary: string;
  duration: string;
  participation: string;
  applyInDays: number;
  status: OpportunityStatus;
  mentorName: string;
};

export const OPPORTUNITIES: SeedOpportunity[] = [
  {
    id: 'b1',
    track: 'BUILD',
    kind: 'project',
    category: 'Web app',
    cover: 'web',
    title: 'Campus Events App',
    summary:
      'Build a web app that helps IST students discover, RSVP and check in to campus events.',
    duration: '10 weeks',
    participation: 'Team of 3 to 5',
    applyInDays: 24,
    status: 'Open',
    mentorName: 'Priya Nair',
  },
  {
    id: 'b2',
    track: 'BUILD',
    kind: 'project',
    category: 'AI product',
    cover: 'ai',
    title: 'AI Study Buddy for IST LMS',
    summary:
      'Prototype an assistant that helps students revise course content.',
    duration: '12 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 29,
    status: 'Open',
    mentorName: 'Rahul Menon',
  },
  {
    id: 'b3',
    track: 'BUILD',
    kind: 'project',
    category: 'Testing & QA',
    cover: 'qa',
    title: 'IST LMS Accessibility Audit',
    summary:
      'Test LMS screens against accessibility guidelines and report issues.',
    duration: '4 weeks',
    participation: 'Individual',
    applyInDays: 2,
    status: 'Closing soon',
    mentorName: 'Sneha Iyer',
  },
  {
    id: 'b4',
    track: 'BUILD',
    kind: 'project',
    category: 'Mobile app',
    cover: 'mobile',
    title: 'Alumni Connect Mobile App',
    summary: 'Connect current students with IST alumni for guidance.',
    duration: '8 weeks',
    participation: 'Individual or team',
    applyInDays: 36,
    status: 'Open',
    mentorName: 'Karan Shah',
  },
  {
    id: 'b5',
    track: 'BUILD',
    kind: 'project',
    category: 'Product design',
    cover: 'ai',
    title: 'IST Design System Sprint',
    summary: 'Document and test reusable UI components used across IST apps.',
    duration: '6 weeks',
    participation: 'Individual',
    applyInDays: 4,
    status: 'Full',
    mentorName: 'Anjali Rao',
  },
  {
    id: 'b6',
    track: 'BUILD',
    kind: 'project',
    category: 'Web app',
    cover: 'web',
    title: 'Placement Prep Tracker',
    summary:
      'Help final year students plan applications, mock interviews and deadlines.',
    duration: '8 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 34,
    status: 'Open',
    mentorName: 'Priya Nair',
  },
  {
    id: 'b7',
    track: 'BUILD',
    kind: 'project',
    category: 'Mobile app',
    cover: 'mobile',
    title: 'Smart Canteen Pre-order App',
    summary: 'Let students pre-order canteen meals and skip the queue.',
    duration: '10 weeks',
    participation: 'Team of 3 to 5',
    applyInDays: 32,
    status: 'Open',
    mentorName: 'Karan Shah',
  },
  {
    id: 'b8',
    track: 'BUILD',
    kind: 'project',
    category: 'AI product',
    cover: 'ai',
    title: 'AI Resume Reviewer',
    summary: 'Give students simple, specific feedback on their resumes.',
    duration: '8 weeks',
    participation: 'Team of 2 to 4',
    applyInDays: 3,
    status: 'Closing soon',
    mentorName: 'Rahul Menon',
  },
  {
    id: 'b9',
    track: 'BUILD',
    kind: 'project',
    category: 'Web app',
    cover: 'web',
    title: 'Faculty Feedback Dashboard',
    summary: 'Turn course feedback into clear actions for faculty.',
    duration: '6 weeks',
    participation: 'Individual or team',
    applyInDays: 39,
    status: 'Open',
    mentorName: 'Anjali Rao',
  },
  {
    id: 'r2',
    track: 'RUN',
    kind: 'programme',
    category: 'Market research',
    cover: 'research',
    title: 'Campus Café Market Research',
    summary:
      'Interview students and recommend a new menu concept for the café.',
    duration: '5 weeks',
    participation: 'Team of 2 to 4',
    applyInDays: 22,
    status: 'Open',
    mentorName: 'Meera Kulkarni',
  },
  {
    id: 'r3',
    track: 'RUN',
    kind: 'challenge',
    category: 'Challenge',
    cover: 'challenge',
    title: 'Business Case Challenge 2027',
    summary: 'Three rounds. Solve a business case and pitch to a jury.',
    duration: '6 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 26,
    status: 'Open',
    mentorName: 'Jury panel',
  },
  {
    id: 'r4',
    track: 'RUN',
    kind: 'programme',
    category: 'Sales',
    cover: 'sales',
    title: 'Sales Sprint: EdTech Partnerships',
    summary: 'Practise a full sales cycle with approved partner leads.',
    duration: '6 weeks',
    participation: 'Team of 2 to 3',
    applyInDays: 11,
    status: 'Open',
    mentorName: 'Vikram Desai',
  },
  {
    id: 'r5',
    track: 'RUN',
    kind: 'programme',
    category: 'Operations',
    cover: 'sales',
    title: 'Run the Campus Merch Store',
    summary: 'Manage stock, pricing and weekend pop-up sales for IST merch.',
    duration: '6 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 24,
    status: 'Open',
    mentorName: 'Vikram Desai',
  },
  {
    id: 'r6',
    track: 'RUN',
    kind: 'programme',
    category: 'Sales & marketing',
    cover: 'sales',
    title: 'Social Media Growth Sprint',
    summary: 'Grow an IST club page with a 4 week content plan.',
    duration: '4 weeks',
    participation: 'Team of 2 to 3',
    applyInDays: 20,
    status: 'Open',
    mentorName: 'Meera Kulkarni',
  },
  {
    id: 'r7',
    track: 'RUN',
    kind: 'programme',
    category: 'Market research',
    cover: 'research',
    title: 'Alumni App Customer Interviews',
    summary: 'Find out what would make alumni and students use an alumni app.',
    duration: '4 weeks',
    participation: 'Individual or team',
    applyInDays: 28,
    status: 'Open',
    mentorName: 'Meera Kulkarni',
  },
  {
    id: 'r8',
    track: 'RUN',
    kind: 'programme',
    category: 'Finance literacy',
    cover: 'research',
    title: 'Pricing Lab: Local Coaching Centre',
    summary:
      'Test new fee plans for a coaching centre using real enquiry data.',
    duration: '5 weeks',
    participation: 'Team of 2 to 4',
    applyInDays: 30,
    status: 'Open',
    mentorName: 'Vikram Desai',
  },
  {
    id: 'r9',
    track: 'RUN',
    kind: 'challenge',
    category: 'Challenge',
    cover: 'challenge',
    title: 'Inter-campus Marketing Challenge',
    summary: 'Two rounds. Plan a campaign and pitch it to marketing leaders.',
    duration: '4 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 34,
    status: 'Open',
    mentorName: 'Jury panel',
  },
  {
    id: 'r10',
    track: 'RUN',
    kind: 'challenge',
    category: 'Challenge',
    cover: 'challenge',
    title: 'Supply Chain Case Challenge',
    summary: 'Solve a delivery delay case for a growing D2C brand.',
    duration: '5 weeks',
    participation: 'Team of 3 to 4',
    applyInDays: 42,
    status: 'Open',
    mentorName: 'Jury panel',
  },
];

export type SeedSimTask = {
  title: string;
  input: 'answer' | 'upload';
  prompt: string;
};

export type SeedSimulation = {
  id: string;
  domain: string;
  title: string;
  summary: string;
  duration: string;
  level: string;
  brief: string;
  tasks: SeedSimTask[];
  files: FileItem[];
};

const GENERIC_TASKS: SeedSimTask[] = [
  {
    title: 'Read the scenario and download the data',
    input: 'answer',
    prompt:
      'You have joined a small campus business. Study the brief and the sample data, then note the main goal. In one line, what is the business trying to achieve?',
  },
  {
    title: 'Analyse the data and find the main problem',
    input: 'upload',
    prompt:
      'Find the one number that explains most of the problem. Upload a short report (PDF or slides) with your finding.',
  },
  {
    title: 'Plan your solution and test one idea',
    input: 'upload',
    prompt:
      'Pick one idea, test it on the sample data and upload your plan with the result.',
  },
  {
    title: 'Final report and presentation',
    input: 'upload',
    prompt:
      'Upload your final report and a 5-slide presentation for your mentor.',
  },
];

const GENERIC_FILES: FileItem[] = [
  { id: 'f_brief', name: 'Scenario_brief.pdf', size: '220 KB' },
  { id: 'f_data', name: 'Sample_data.xlsx', size: '1.4 MB' },
];

export const SIMULATIONS: SeedSimulation[] = [
  {
    id: 's1',
    domain: 'Operations',
    title: 'Retail Store Operations',
    summary: 'Manage stock, staff shifts and complaints for a simulated store.',
    duration: '4 weeks',
    level: 'Beginner friendly',
    brief:
      'You manage "FreshMart", a small store near campus. Sales dropped 18% last month. Find out why and fix it.',
    tasks: [
      {
        title: 'Read the scenario',
        input: 'answer',
        prompt: 'In one line, what is FreshMart trying to fix?',
      },
      {
        title: 'Analyse last month of sales',
        input: 'upload',
        prompt: 'Upload your sales analysis.',
      },
      {
        title: 'Handle a stock shortage',
        input: 'upload',
        prompt:
          'Three best-selling items ran out on Saturday. Decide what to reorder and how to tell customers. Upload your decision note.',
      },
      {
        title: 'Fix the weekend staffing plan',
        input: 'upload',
        prompt:
          'Weekend queues are long. Upload a new staffing plan for Saturday and Sunday.',
      },
      {
        title: 'Final report',
        input: 'upload',
        prompt:
          'Upload your final report with the one change that will bring sales back.',
      },
    ],
    files: [
      { id: 'f_sales', name: 'FreshMart_sales_Nov.xlsx', size: '2.1 MB' },
      { id: 'f_stock', name: 'Stock_levels_week3.csv', size: '340 KB' },
      { id: 'f_compl', name: 'Customer_complaints.pdf', size: '180 KB' },
    ],
  },
  {
    id: 's2',
    domain: 'Sales',
    title: 'B2B Software Sales Cycle',
    summary: 'Take a lead from first call to proposal with a role-play client.',
    duration: '3 weeks',
    level: 'Beginner friendly',
    brief: 'Take a lead from first call to proposal with a role-play client.',
    tasks: GENERIC_TASKS,
    files: GENERIC_FILES,
  },
  {
    id: 's3',
    domain: 'Marketing',
    title: 'Launch a Campus Brand',
    summary: 'Plan a launch campaign with a fixed budget and measure response.',
    duration: '4 weeks',
    level: 'Intermediate',
    brief: 'Plan a launch campaign with a fixed budget and measure response.',
    tasks: GENERIC_TASKS,
    files: GENERIC_FILES,
  },
  {
    id: 's5',
    domain: 'Customer success',
    title: 'Handling Escalations',
    summary: 'Respond to unhappy customers and design a fix that sticks.',
    duration: '2 weeks',
    level: 'Intermediate',
    brief: 'Respond to unhappy customers and design a fix that sticks.',
    tasks: GENERIC_TASKS,
    files: GENERIC_FILES,
  },
  {
    id: 's6',
    domain: 'Logistics',
    title: 'Last-mile Delivery Planning',
    summary: 'Plan delivery routes and handle delays for a local business.',
    duration: '3 weeks',
    level: 'Intermediate',
    brief: 'Plan delivery routes and handle delays for a local business.',
    tasks: GENERIC_TASKS,
    files: GENERIC_FILES,
  },
  {
    id: 's7',
    domain: 'HR',
    title: 'Hiring Your First Team',
    summary: 'Write a role, screen candidates and plan onboarding.',
    duration: '2 weeks',
    level: 'Beginner friendly',
    brief: 'Write a role, screen candidates and plan onboarding.',
    tasks: GENERIC_TASKS,
    files: GENERIC_FILES,
  },
];

export const PROJECT_ID = 'p1';

export const PROJECT = {
  id: PROJECT_ID,
  title: 'Smart Attendance Tracker',
  teamName: 'Team Byte Builders',
  inviteCode: 'BYTE-7K2Q',
  mentor: PEOPLE.priya,
  team: [
    {
      name: 'Aarav Sharma',
      initials: 'AS',
      color: '#6C61C9',
      role: 'Team leader · Frontend',
      isMe: true,
    },
    {
      name: 'Diya Patel',
      initials: 'DP',
      color: '#DD672A',
      role: 'Backend',
      isMe: false,
    },
    {
      name: 'Kabir Singh',
      initials: 'KS',
      color: '#2F6BFF',
      role: 'UI design',
      isMe: false,
    },
    {
      name: 'Ishita Rao',
      initials: 'IR',
      color: '#0E9F8F',
      role: 'Testing',
      isMe: false,
    },
  ],
};

export const seedMilestones = (): Milestone[] => [
  {
    id: 'm1',
    title: 'Understand the problem',
    due: dateLabel(-26),
    state: 'approved',
    brief: 'A one-page problem statement.',
    feedback: null,
  },
  {
    id: 'm2',
    title: 'Wireframes and user flow',
    due: dateLabel(-11),
    state: 'approved',
    brief: 'Wireframes for every screen and the main user flow.',
    feedback: 'Clean flows. Simplify the faculty filter.',
  },
  {
    id: 'm3',
    title: 'Working first version',
    due: dateLabel(3),
    state: 'current',
    brief: 'A check-in flow that saves real attendance records.',
    feedback: null,
  },
  {
    id: 'm4',
    title: 'Testing and fixes',
    due: dateLabel(17),
    state: 'locked',
    brief: 'Test cases, bug list and fixes.',
    feedback: null,
  },
  {
    id: 'm5',
    title: 'Final demo',
    due: dateLabel(30),
    state: 'locked',
    brief: 'A live demo on Demo Day.',
    feedback: null,
  },
];

export const seedTasks = (): ProjectTask[] => [
  {
    id: 't1',
    title: 'Build the check-in screen',
    priority: 'High',
    due: dateLabel(3),
    status: 'In progress',
  },
  {
    id: 't2',
    title: 'Faculty summary view',
    priority: 'Medium',
    due: dateLabel(2),
    status: 'To do',
  },
  {
    id: 't3',
    title: 'Save records to the database',
    priority: 'High',
    due: dateLabel(1),
    status: 'Done',
  },
  {
    id: 't4',
    title: 'Login with the development account',
    priority: 'Medium',
    due: dateLabel(-1),
    status: 'Done',
  },
  {
    id: 't5',
    title: 'Empty and error states',
    priority: 'Low',
    due: dateLabel(7),
    status: 'To do',
  },
];

/** Feedback the mock mentor leaves when approving a milestone. */
export const MILESTONE_FEEDBACK: Record<string, string> = {
  m3: 'Check-in works end to end. Add a loading state before the testing milestone.',
  m4: 'Good test coverage. Two edge cases left, fix them before the demo.',
  m5: 'Great demo. Clear story and a working product.',
};

export const seedLeads = (): Lead[] => [
  {
    id: 'l1',
    organisation: 'Greenleaf Coaching',
    contact: 'Ms. Rekha Joshi',
    stage: 0,
    nextStep: `Intro call · ${dateLabel(2)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l2',
    organisation: 'Bright Minds Academy',
    contact: 'Mr. Arjun Pillai',
    stage: 1,
    nextStep: `Follow-up · ${dateLabel(1)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l3',
    organisation: 'Nova School of Design',
    contact: 'Dr. Fatima Khan',
    stage: 2,
    nextStep: `Meeting · ${dateLabel(4)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l4',
    organisation: 'TechStart Learning Hub',
    contact: 'Mr. Sameer Gupta',
    stage: 3,
    nextStep: `Mentor review · ${dateLabel(1)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l5',
    organisation: 'Horizon Skills Academy',
    contact: 'Ms. Anita Desai',
    stage: 4,
    nextStep: `Agree pilot dates · ${dateLabel(5)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l6',
    organisation: 'Pinnacle Coaching Classes',
    contact: 'Mr. Vivek Menon',
    stage: 0,
    nextStep: `First message · ${dateLabel(3)}`,
    result: null,
    verified: false,
  },
  {
    id: 'l7',
    organisation: 'Riverdale Institute',
    contact: 'Ms. Nisha Verma',
    stage: 5,
    nextStep: 'Won · verified',
    result: 'Won',
    verified: true,
  },
];

/** Applications already sent before the demo starts (no auto-decision). */
export const SEED_APPLICATIONS: Record<string, ApplicationStatus> = {
  b2: 'Applied',
  b4: 'Shortlisted',
  r3: 'Applied',
  r2: 'Accepted',
};

export const seedAchievements = (): Achievement[] => [
  {
    id: 'a1',
    title: 'Research Pro',
    source: 'Campus Café Market Research',
    verifiedBy: 'Meera Kulkarni',
    date: dateLabel(-25),
    track: 'RUN',
    icon: 'research',
    color: '#6C61C9',
  },
  {
    id: 'a2',
    title: 'Milestone: Wireframes',
    source: 'Smart Attendance Tracker',
    verifiedBy: 'Priya Nair',
    date: dateLabel(-11),
    track: 'BUILD',
    icon: 'check',
    color: '#2F6BFF',
  },
  {
    id: 'a3',
    title: 'Unit Economics',
    source: 'Café Unit Economics',
    verifiedBy: 'Vikram Desai',
    date: dateLabel(-13),
    track: 'RUN',
    icon: 'chart',
    color: '#0E9F8F',
  },
  {
    id: 'a4',
    title: 'Accessibility Auditor',
    source: 'IST LMS Accessibility Audit',
    verifiedBy: 'Sneha Iyer',
    date: dateLabel(-21),
    track: 'BUILD',
    icon: 'bug',
    color: '#0EA5E9',
  },
];

export const seedCertificates = () => [
  {
    id: 'c1',
    title: 'Café Unit Economics',
    subtitle: `Simulation · ${dateLabel(-13)}`,
  },
  {
    id: 'c2',
    title: 'IST LMS Accessibility Audit',
    subtitle: `Project · ${dateLabel(-21)}`,
  },
  {
    id: 'c3',
    title: 'Milestone 2: Wireframes',
    subtitle: `Smart Attendance Tracker · ${dateLabel(-11)}`,
  },
];

export const seedSkills = (): Skill[] => [
  { name: 'Problem solving', score: 82, note: null },
  { name: 'Research', score: 80, note: null },
  { name: 'Leadership', score: 76, note: null },
  { name: 'Business understanding', score: 72, note: null },
  { name: 'Finance literacy', score: 70, note: null },
  { name: 'Sales', score: 64, note: null },
  { name: 'Operations', score: 58, note: null },
  { name: 'Negotiation', score: null, note: 'Waiting for mentor review' },
  { name: 'Marketing', score: null, note: 'Not assessed yet' },
];

export const seedRewards = (): Reward[] => [
  {
    id: 'w1',
    title: 'Milestone 2 completed',
    detail: 'Certificate + 50 points',
    stage: 3,
    icon: 'flag',
  },
  {
    id: 'w2',
    title: 'Best Research Insight',
    detail: 'Recognition badge',
    stage: 4,
    icon: 'award',
  },
  {
    id: 'w3',
    title: 'Café Unit Economics',
    detail: 'Certificate',
    stage: 4,
    icon: 'file',
  },
  {
    id: 'w4',
    title: 'Sales Sprint verified win',
    detail: '₹2,000 (team)',
    stage: 2,
    icon: 'gift',
  },
];

export const LEADERBOARD_OTHERS = [
  { name: 'Neha Gupta', initials: 'NG', campus: 'IST Pune', points: 1240 },
  {
    name: 'Rohan Mehta',
    initials: 'RM',
    campus: 'IST Bengaluru',
    points: 1185,
  },
  { name: 'Sara Thomas', initials: 'ST', campus: 'IST Kochi', points: 1120 },
  {
    name: 'Vivek Reddy',
    initials: 'VR',
    campus: 'IST Hyderabad',
    points: 1040,
  },
  { name: 'Ananya Bose', initials: 'AB', campus: 'IST Kolkata', points: 990 },
  { name: 'Tanvi Kapoor', initials: 'TK', campus: 'IST Delhi', points: 910 },
  { name: 'Ishaan Verma', initials: 'IV', campus: 'IST Jaipur', points: 870 },
];

export const seedNotifications = (): AppNotification[] => [
  {
    id: 'n1',
    icon: 'msg',
    tone: 'secondary',
    text: 'Priya left feedback on Wireframes and user flow',
    time: '2 hours ago',
    read: false,
    link: { screen: 'project', projectId: PROJECT_ID, section: 'milestones' },
  },
  {
    id: 'n2',
    icon: 'users',
    tone: 'primary',
    text: 'Diya invited you to join Deal Makers',
    time: '5 hours ago',
    read: false,
    link: { screen: 'project', projectId: PROJECT_ID, section: 'team' },
  },
  {
    id: 'n3',
    icon: 'cal',
    tone: 'warning',
    text: `Weekly review on ${dayParts(3).weekday}, ${dateLabel(3)} at 4:00 PM`,
    time: 'Yesterday',
    read: false,
    link: { screen: 'reviews' },
  },
  {
    id: 'n4',
    icon: 'gift',
    tone: 'success',
    text: 'Your reward Best Research Insight was approved',
    time: '3 days ago',
    read: true,
    link: { screen: 'rewards' },
  },
];

export const ACTION_ITEMS = [
  { id: 'ai1', text: 'Simplify the faculty filter', done: true },
  { id: 'ai2', text: 'Add loading state for check-in', done: false },
  { id: 'ai3', text: 'Share repo access with mentor', done: true },
  { id: 'ai4', text: 'Plan test cases with Ishita', done: false },
];

export const COMPLETED_BUILD = (): CompletedItem[] => [
  {
    id: 'cb1',
    track: 'BUILD',
    title: 'IST LMS Accessibility Audit',
    subtitle: `Individual · Finished ${dateLabel(-27)}`,
    outcome: 'Certificate earned',
  },
  {
    id: 'cb2',
    track: 'BUILD',
    title: 'Hostel Room Booking Portal',
    subtitle: `Team · Finished ${dateLabel(-73)}`,
    outcome: 'Demo Day finalist',
  },
  {
    id: 'cb3',
    track: 'BUILD',
    title: 'IST Events Landing Page Revamp',
    subtitle: `Individual · Finished ${dateLabel(-121)}`,
    outcome: 'Certificate earned',
  },
  {
    id: 'cb4',
    track: 'BUILD',
    title: 'Library Book Finder (Mobile)',
    subtitle: `Team · Finished ${dateLabel(-170)}`,
    outcome: 'Reward ₹1,500 (team)',
  },
];

export const COMPLETED_RUN = (): CompletedItem[] => [
  {
    id: 'cr1',
    track: 'RUN',
    title: 'Café Unit Economics',
    subtitle: `Simulation · Finished ${dateLabel(-19)}`,
    outcome: 'Certificate earned',
  },
  {
    id: 'cr2',
    track: 'RUN',
    title: 'Customer Discovery Sprint',
    subtitle: `Programme · Finished ${dateLabel(-25)}`,
    outcome: 'Best Research Insight',
  },
  {
    id: 'cr3',
    track: 'RUN',
    title: 'Handling Escalations (practice run)',
    subtitle: `Simulation · Finished ${dateLabel(-45)}`,
    outcome: 'Certificate earned',
  },
  {
    id: 'cr4',
    track: 'RUN',
    title: 'IST Startup Pitch Challenge 2026',
    subtitle: `Challenge · Finished ${dateLabel(-94)}`,
    outcome: 'Round 2 qualifier',
  },
];

export const FAQ: Record<Track | 'General', Faq[]> = {
  BUILD: [
    {
      question: 'Do I need to know coding already?',
      answer:
        'No. Basic skills help, but there is no test. You learn while building, with your team and mentor.',
    },
    {
      question: 'How much time does a project take?',
      answer: 'About 6 hours a week. Each project page shows its exact length.',
    },
    {
      question: 'Can I join with my friends?',
      answer:
        "Yes. Create a team and share your invite code, or join a friend's team. You can also apply solo.",
    },
    {
      question: 'What if I get stuck?',
      answer:
        'Message your mentor, or share a blocker before your weekly review.',
    },
    {
      question: 'What do I get at the end?',
      answer:
        'A certificate, a verified badge on your Student Passport and, for some projects, an approved reward.',
    },
  ],
  RUN: [
    {
      question: 'Do I need business experience?',
      answer:
        'No. Every task explains what to do and gives you sample data to work with.',
    },
    {
      question: 'Simulation or programme?',
      answer:
        'A simulation is solo practice with sample data and starts right away. A programme is real work with a team and needs a short application.',
    },
    {
      question: 'Do I get paid?',
      answer:
        'Some challenges and verified results earn approved rewards. Payments happen outside this app.',
    },
    {
      question: 'Who can I contact in the Sales Tracker?',
      answer:
        'Only organisations on the approved list from your programme team.',
    },
    {
      question: 'How are my skills scored?',
      answer:
        'Your mentor reviews your work against a simple rubric. Only reviewed work changes your scores.',
    },
  ],
  General: [
    {
      question: 'Where are my certificates?',
      answer: 'In My Passport under Certificates.',
    },
    {
      question: 'How do weekly reviews work?',
      answer: 'You meet your mentor for 20 to 30 minutes each week.',
    },
    {
      question: 'Can I do BUILD and RUN together?',
      answer: 'Yes. 1 BUILD project and up to 2 RUN programmes per season.',
    },
  ],
};
