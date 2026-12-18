import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  CircleQuestionMark,
  Gift,
  LogOut,
  MessageSquare,
  Palette,
  Play,
  Radar,
  RotateCcw,
  Send,
  ShieldCheck,
  Trophy,
  User,
  Users,
} from 'lucide-react-native';
import { View } from 'react-native';
import { env } from '@config/env';
import { featureFlags } from '@config/featureFlags';
import { signOut } from '@features/auth';
import {
  selectThemePreference,
  themePreferenceChanged,
  type ThemePreference,
} from '@features/preferences';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetMeQuery,
  useResetDemoMutation,
} from '@services/api/earn';
import { openLink } from '@services/links/openLink';
import { useAppDispatch, useAppSelector } from '@store/hooks';
import { makeStyles } from '@theme';
import {
  Button,
  Card,
  Chip,
  ConfirmDialog,
  HeaderBar,
  IconTile,
  LoadState,
  Screen,
  Text,
  toast,
} from '@ui';
import { MenuRow } from '../../components/MenuRow';

const THEME_LABEL: Record<ThemePreference, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};
const NEXT_THEME: Record<ThemePreference, ThemePreference> = {
  system: 'light',
  light: 'dark',
  dark: 'system',
};

/** Me (avatar, top right): profile, stats, menu, log out (prototype `me`). */
export function MeScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const theme = useAppSelector(selectThemePreference);
  const q = useGetMeQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [resetDemo, reset] = useResetDemoMutation();
  const [dialog, setDialog] = useState<'logout' | 'reset' | null>(null);
  const [leaving, setLeaving] = useState(false);
  const me = q.data;

  const logOut = async () => {
    setLeaving(true);
    await dispatch(signOut());
  };

  const doReset = async () => {
    try {
      await resetDemo().unwrap();
      setDialog(null);
      toast.success('Demo data reset', { icon: RotateCcw });
    } catch (e) {
      setDialog(null);
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Screen
      header={<HeaderBar title="Me" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="me.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[96, 72, 360]}
      >
        {me ? (
          <>
            <Card style={styles.profile}>
              <IconTile icon={User} tone="secondary" size={56} round />
              <View style={styles.flex}>
                <Text variant="headline">{me.name}</Text>
                <Text variant="body" color="textSecondary">
                  {me.programme}
                </Text>
                <Chip label={me.role} tone="secondary" style={styles.role} />
              </View>
            </Card>

            <View style={styles.stats}>
              {[
                [
                  me.points.toLocaleString('en-IN'),
                  'Points',
                  () => navigation.navigate('Leaderboard'),
                ],
                [
                  String(me.verified),
                  'Verified',
                  () => navigation.navigate('Passport'),
                ],
                [
                  `#${me.rank}`,
                  'Rank',
                  () => navigation.navigate('Leaderboard'),
                ],
              ].map(([v, k, onPress]) => (
                <Card key={k as string} style={styles.stat}>
                  <Text
                    variant="stat"
                    align="center"
                    onPress={onPress as () => void}
                    testID={`me.stat.${(k as string).toLowerCase()}`}
                  >
                    {v as string}
                  </Text>
                  <Text variant="caption" color="textSecondary" align="center">
                    {k as string}
                  </Text>
                </Card>
              ))}
            </View>

            <Card style={styles.menu}>
              <MenuRow
                icon={Send}
                tone="primary"
                title="Your applications"
                badge={me.applications ? `${me.applications} sent` : undefined}
                onPress={() => navigation.navigate('Applications')}
                divider
                testID="me.applications"
              />
              <MenuRow
                icon={Radar}
                tone="secondary"
                title="My skills"
                onPress={() => navigation.navigate('Skills')}
                divider
                testID="me.skills"
              />
              <MenuRow
                icon={ShieldCheck}
                tone="success"
                title="My Passport"
                onPress={() => navigation.navigate('Passport')}
                divider
                testID="me.passport"
              />
              <MenuRow
                icon={Users}
                tone="primary"
                title="Teams and invites"
                badge={me.invites ? `${me.invites} invite` : undefined}
                onPress={() =>
                  navigation.navigate('Project', {
                    projectId: 'p1',
                    section: 'team',
                  })
                }
                divider
              />
              <MenuRow
                icon={MessageSquare}
                tone="secondary"
                title="Weekly reviews"
                badge={me.unreadReviews ? 'New' : undefined}
                onPress={() => navigation.navigate('Reviews')}
                divider
              />
              <MenuRow
                icon={Gift}
                tone="warning"
                title="Rewards and certificates"
                onPress={() => navigation.navigate('Rewards')}
                divider
                testID="me.rewards"
              />
              <MenuRow
                icon={Trophy}
                tone="warning"
                title="Leaderboard"
                onPress={() => navigation.navigate('Leaderboard')}
                divider
                testID="me.leaderboard"
              />
              <MenuRow
                icon={Play}
                title="Welcome tour"
                onPress={() =>
                  navigation.navigate('WelcomeTour', { replay: true })
                }
                divider
              />
              {featureFlags.darkMode ? (
                <MenuRow
                  icon={Palette}
                  title="Appearance"
                  value={THEME_LABEL[theme]}
                  onPress={() =>
                    dispatch(themePreferenceChanged(NEXT_THEME[theme]))
                  }
                  divider
                />
              ) : null}
              {featureFlags.mockApi ? (
                <MenuRow
                  icon={RotateCcw}
                  title="Reset demo data"
                  onPress={() => setDialog('reset')}
                  divider
                  testID="me.reset"
                />
              ) : null}
              <MenuRow
                icon={CircleQuestionMark}
                title="Help and support"
                onPress={() => openLink(env.LMS_URL)}
              />
            </Card>

            <Button
              label="Log out"
              icon={LogOut}
              variant="dangerOutline"
              onPress={() => setDialog('logout')}
              style={styles.logout}
              testID="me.logout"
            />
          </>
        ) : null}
      </LoadState>

      <ConfirmDialog
        visible={dialog === 'logout'}
        title="Log out?"
        message="You will need your IST email and password to sign in again."
        icon={LogOut}
        tone="danger"
        confirmLabel="Log out"
        loading={leaving}
        onConfirm={logOut}
        onCancel={() => setDialog(null)}
        testID="me.logoutDialog"
      />
      <ConfirmDialog
        visible={dialog === 'reset'}
        title="Reset demo data?"
        message="Applications, submissions, leads and rewards go back to the sample data."
        icon={RotateCcw}
        tone="primary"
        confirmLabel="Reset"
        loading={reset.isLoading}
        onConfirm={doReset}
        onCancel={() => setDialog(null)}
      />
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  flex: { flex: 1 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  role: { marginTop: 6 },
  stats: { flexDirection: 'row', gap: 10 },
  stat: { flex: 1, paddingVertical: t.space.md, alignItems: 'center' },
  menu: { paddingVertical: t.space.xs },
  logout: { height: 48, borderRadius: t.radii.md },
}));
