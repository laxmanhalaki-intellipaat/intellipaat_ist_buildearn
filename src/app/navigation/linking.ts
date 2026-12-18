import type { LinkingOptions } from '@react-navigation/native';
import { Linking, Platform, Settings } from 'react-native';
import { DEEP_LINK_SCHEME } from '@config/constants';
import type { RootStackParamList } from './types';

/**
 * istbuildearn://projects/p1/milestones, istbuildearn://run/tracker … (signed-in
 * screens only resolve after sign-in). Rename the scheme together with the
 * native config (Info.plist / AndroidManifest) and DEEP_LINK_SCHEME.
 */
export const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [DEEP_LINK_SCHEME],
  /**
   * Dev builds on iOS: `xcrun simctl launch <device> com.intellipaat.istbuildearn
   * -devUrl istbuildearn://home` opens that link on launch (launch args land in
   * NSUserDefaults). Used for screenshot / QA scripts, since `simctl openurl`
   * stops at an "Open in IST Build & Earn?" prompt on a headless simulator.
   */
  async getInitialURL() {
    if (__DEV__ && Platform.OS === 'ios') {
      try {
        const devUrl: unknown = Settings.get('devUrl');
        if (typeof devUrl === 'string' && devUrl) return devUrl;
      } catch {
        // no SettingsManager (Jest)
      }
    }
    return Linking.getInitialURL();
  },
  config: {
    screens: {
      Onboarding: 'welcome',
      SignIn: 'signin',
      Main: {
        screens: {
          HomeTab: 'home',
          BuildTab: 'build/:tab?',
          RunTab: 'run/:tab?',
        },
      },
      Opportunity: 'opportunities/:id',
      Applications: 'applications',
      Project: 'projects/:projectId/:section?',
      Simulation: 'simulations/:id',
      Me: 'me',
      Passport: 'passport',
      Skills: 'skills',
      Rewards: 'rewards',
      Leaderboard: 'leaderboard',
      Notifications: 'notifications',
      Reviews: 'reviews',
    },
  },
};
