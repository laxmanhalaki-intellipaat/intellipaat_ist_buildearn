import {
  Bug,
  ChartColumn,
  Code2,
  Handshake,
  Layers,
  Search,
  Trophy,
  Zap,
  type LucideIcon,
} from 'lucide-react-native';
import type {
  ApplicationStatus,
  CoverKey,
  OpportunityStatus,
} from '@services/api/earn';
import type { GradientName } from '@theme';
import type { ChipTone } from '@ui';

/** Cover art per opportunity type (prototype COV). */
export const COVERS: Record<
  CoverKey,
  { gradient: GradientName; icon: LucideIcon }
> = {
  web: { gradient: 'coverWeb', icon: Code2 },
  ai: { gradient: 'coverAi', icon: Zap },
  qa: { gradient: 'coverQa', icon: Bug },
  mobile: { gradient: 'coverMobile', icon: Layers },
  sim: { gradient: 'coverSim', icon: ChartColumn },
  research: { gradient: 'coverResearch', icon: Search },
  challenge: { gradient: 'coverChallenge', icon: Trophy },
  sales: { gradient: 'coverSales', icon: Handshake },
};

export type StatusLabel = OpportunityStatus | ApplicationStatus;

export const STATUS_TONE: Record<StatusLabel, ChipTone> = {
  Open: 'success',
  'Closing soon': 'warning',
  Full: 'neutral',
  Applied: 'secondary',
  Shortlisted: 'primary',
  Accepted: 'success',
  Enrolled: 'success',
  'Not selected': 'danger',
};
