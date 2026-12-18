import type { NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { ProjectSection } from '@services/api/earn';

export type BuildTabKey = 'mine' | 'open' | 'saved' | 'how';
export type RunTabKey = 'mine' | 'explore' | 'tracker' | 'how';
export type RunExploreFilter = 'all' | 'prog' | 'sim' | 'chal' | 'saved';

/** Bottom tabs (prototype TABS: Home · BUILD · RUN). */
export type MainTabParamList = {
  HomeTab: undefined;
  BuildTab: { tab?: BuildTabKey } | undefined;
  RunTab: { tab?: RunTabKey; filter?: RunExploreFilter } | undefined;
};

export type RootStackParamList = {
  /** First launch only: intro slides before Sign in */
  Onboarding: undefined;
  /** the intro slides again, from Me (ends by going back) */
  WelcomeTour: { replay?: boolean } | undefined;
  SignIn: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  /** a BUILD project or RUN programme / challenge: details, Apply, Save */
  Opportunity: { id: string };
  /** Me → Your applications */
  Applications: undefined;
  /** project workspace: overview, tasks, milestones, team, mentor */
  Project: { projectId: string; section?: ProjectSection };
  /** one simulation: tasks, files, submissions, mentor */
  Simulation: { id: string };
  /** avatar → Me (profile + menu) */
  Me: undefined;
  Passport: undefined;
  Skills: undefined;
  Rewards: undefined;
  Leaderboard: undefined;
  Notifications: undefined;
  /** weekly mentor reviews (header message icon) */
  Reviews: undefined;
};

export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
