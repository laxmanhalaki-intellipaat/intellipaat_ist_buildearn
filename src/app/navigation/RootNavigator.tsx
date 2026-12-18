import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  OnboardingScreen,
  SignInScreen,
  selectIsLoggedIn,
} from '@features/auth';
import {
  LeaderboardScreen,
  MeScreen,
  NotificationsScreen,
  PassportScreen,
  ReviewsScreen,
  RewardsScreen,
  SkillsScreen,
} from '@features/me';
import { selectOnboardingSeen } from '@features/preferences';
import {
  ApplicationsScreen,
  OpportunityScreen,
  SimulationScreen,
} from '@features/programmes';
import { ProjectScreen } from '@features/workspace';
import { useAppSelector } from '@store/hooks';
import { MainTabNavigator } from './MainTabNavigator';
import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Signed out → intro slides (first launch) → SignIn. Signed in → tabs plus the
 * detail screens. Signing in or out swaps the screen set.
 */
export function RootNavigator() {
  const isLoggedIn = useAppSelector(selectIsLoggedIn);
  const onboardingSeen = useAppSelector(selectOnboardingSeen);

  if (!isLoggedIn) {
    return (
      <Stack.Navigator
        initialRouteName={onboardingSeen ? 'SignIn' : 'Onboarding'}
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen
          name="SignIn"
          component={SignInScreen}
          // after logout, slide back (pop) instead of pushing forward
          options={{ animationTypeForReplace: 'pop' }}
        />
      </Stack.Navigator>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Main" component={MainTabNavigator} />
      <Stack.Screen name="Opportunity" component={OpportunityScreen} />
      <Stack.Screen name="Applications" component={ApplicationsScreen} />
      <Stack.Screen name="Project" component={ProjectScreen} />
      <Stack.Screen name="Simulation" component={SimulationScreen} />
      <Stack.Screen name="Me" component={MeScreen} />
      <Stack.Screen name="Passport" component={PassportScreen} />
      <Stack.Screen name="Skills" component={SkillsScreen} />
      <Stack.Screen name="Rewards" component={RewardsScreen} />
      <Stack.Screen name="Leaderboard" component={LeaderboardScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
      <Stack.Screen name="Reviews" component={ReviewsScreen} />
      {/* own name: a screen named like one in the signed-out set keeps the
          intro open after signing in */}
      <Stack.Screen
        name="WelcomeTour"
        component={OnboardingScreen}
        initialParams={{ replay: true }}
      />
    </Stack.Navigator>
  );
}
