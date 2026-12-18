import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import { apiErrorMessage, useGetLeaderboardQuery } from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Card,
  Chip,
  HeaderBar,
  InitialsAvatar,
  LoadState,
  Screen,
  Text,
} from '@ui';

/** Me → Leaderboard (prototype `leaderboard`). */
export function LeaderboardScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const q = useGetLeaderboardQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const lb = q.data;
  return (
    <Screen
      header={<HeaderBar title="Leaderboard" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="leaderboard.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[24, 420]}
      >
        {lb ? (
          <>
            <Text variant="body" color="textSecondary">
              {lb.scope}
            </Text>
            <Card style={styles.card}>
              {lb.entries.map((e, i) => (
                <View
                  key={`${e.rank}.${e.name}`}
                  style={[
                    styles.row,
                    i < lb.entries.length - 1 && styles.divider,
                    e.isMe && styles.me,
                  ]}
                  testID={e.isMe ? 'leaderboard.me' : undefined}
                >
                  <Text
                    variant="bodyStrong"
                    color={e.rank <= 3 ? 'primary' : 'textMuted'}
                    style={styles.rank}
                  >
                    {e.rank}
                  </Text>
                  <InitialsAvatar
                    initials={e.initials}
                    toneKey={e.name}
                    size={30}
                    filled={e.isMe}
                  />
                  <View style={styles.flex}>
                    <View style={styles.nameRow}>
                      <Text variant="bodyStrong">{e.name}</Text>
                      {e.isMe ? <Chip label="You" tone="primary" /> : null}
                    </View>
                    <Text variant="caption" color="textSecondary">
                      {e.campus}
                    </Text>
                  </View>
                  <Text variant="bodyStrong">
                    {e.points.toLocaleString('en-IN')}
                  </Text>
                </View>
              ))}
            </Card>
          </>
        ) : null}
      </LoadState>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  card: { padding: 0, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 12,
    paddingHorizontal: t.space.lg,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  me: { backgroundColor: t.colors.primarySoft },
  rank: { width: 22 },
  flex: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
}));
