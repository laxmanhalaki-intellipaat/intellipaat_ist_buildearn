import { storage } from '@services/storage/mmkv';
import { logger } from '@utils/logger';
import type {
  Achievement,
  ActionItem,
  ApplicationStatus,
  AppNotification,
  Certificate,
  Lead,
  Milestone,
  ProjectTask,
  Reward,
  Skill,
} from '../types';
import {
  ACTION_ITEMS,
  SEED_APPLICATIONS,
  seedAchievements,
  seedCertificates,
  seedLeads,
  seedMilestones,
  seedNotifications,
  seedRewards,
  seedSkills,
  seedTasks,
} from './seed';

/** One simulation the student has started. */
export type SimProgress = {
  startedAt: number;
  /** tasks done (approved or completed) */
  done: number;
  /** the task waiting for mentor review */
  review: { index: number; submittedAt: number; content: string } | null;
  /** what was handed in per task index ("Answer: …" or a file name) */
  handedIn: Record<number, string>;
  /** "Just started" until the simulation is opened once */
  fresh: boolean;
};

export type MockDb = {
  version: number;
  saved: string[];
  applications: Record<
    string,
    {
      status: ApplicationStatus;
      at: number;
      /** sent in this session: the mock team decides after the review delay */
      pending: boolean;
    }
  >;
  milestones: Milestone[];
  milestoneSubmittedAt: Record<string, number>;
  tasks: ProjectTask[];
  sims: Record<string, SimProgress>;
  leads: Lead[];
  leadWonAt: Record<string, number>;
  actionItems: ActionItem[];
  reviewAcknowledged: boolean;
  blockers: string[];
  notifications: AppNotification[];
  achievements: Achievement[];
  certificates: Certificate[];
  skills: Skill[];
  rewards: Reward[];
  bonusPoints: number;
  /** id counter for new rows */
  seq: number;
};

const KEY = 'earn.mockdb';
const VERSION = 1;

function createDb(): MockDb {
  const longAgo = Date.now() - 30 * 24 * 3600 * 1000;
  return {
    version: VERSION,
    saved: ['b2', 'r6'],
    applications: Object.fromEntries(
      Object.entries(SEED_APPLICATIONS).map(([id, status]) => [
        id,
        { status, at: longAgo, pending: false },
      ]),
    ),
    milestones: seedMilestones(),
    milestoneSubmittedAt: {},
    tasks: seedTasks(),
    sims: {
      s1: {
        startedAt: longAgo,
        done: 2,
        review: null,
        handedIn: {
          0: 'Answer: Find why sales dropped 18%',
          1: 'sales_analysis.xlsx',
        },
        fresh: false,
      },
    },
    leads: seedLeads(),
    leadWonAt: {},
    actionItems: ACTION_ITEMS.map(a => ({ ...a })),
    reviewAcknowledged: false,
    blockers: [],
    notifications: seedNotifications(),
    achievements: seedAchievements(),
    certificates: seedCertificates(),
    skills: seedSkills(),
    rewards: seedRewards(),
    bonusPoints: 0,
    seq: 100,
  };
}

let db: MockDb | null = null;

/** The mock database: loaded from MMKV once, created from the seed when missing. */
export function getDb(): MockDb {
  if (db) return db;
  try {
    const raw = storage.getString(KEY);
    const parsed = raw ? (JSON.parse(raw) as MockDb) : null;
    db = parsed?.version === VERSION ? parsed : createDb();
  } catch (e) {
    logger.warn('[mock] stored mock data unreadable, starting fresh', e);
    db = createDb();
  }
  return db;
}

export function saveDb() {
  if (!db) return;
  try {
    storage.set(KEY, JSON.stringify(db));
  } catch (e) {
    logger.warn('[mock] could not save mock data', e);
  }
}

/** Back to the sample data (Me → Reset demo data, and tests). */
export function resetDb() {
  db = createDb();
  saveDb();
}

export function nextId(prefix: string) {
  const d = getDb();
  d.seq += 1;
  return `${prefix}${d.seq}`;
}
