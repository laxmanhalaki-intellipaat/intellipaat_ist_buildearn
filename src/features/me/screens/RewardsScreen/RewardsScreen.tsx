import React from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Award,
  FileText,
  Flag,
  Gift,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetRewardsQuery,
  type Reward,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Card,
  Chip,
  EmptyState,
  HeaderBar,
  IconTile,
  LevelDots,
  LoadState,
  Note,
  Screen,
  Text,
} from '@ui';

const ICON: Record<Reward['icon'], LucideIcon> = {
  flag: Flag,
  award: Award,
  file: FileText,
  gift: Gift,
};
const STAGE = [
  '',
  'Recommended',
  'Approved',
  'Being fulfilled',
  'Received',
] as const;

/** Me → Rewards and certificates (prototype `rewards`). */
export function RewardsScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const q = useGetRewardsQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  return (
    <Screen
      header={<HeaderBar title="Rewards" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="rewards.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[96, 96, 96]}
      >
        {q.data?.length ? (
          q.data.map(r => {
            const done = r.stage === 4;
            return (
              <Card key={r.id} testID={`reward.${r.id}`}>
                <View style={styles.row}>
                  <IconTile
                    icon={ICON[r.icon]}
                    tone={done ? 'success' : 'primary'}
                  />
                  <View style={styles.flex}>
                    <Text variant="cardTitle">{r.title}</Text>
                    <Text variant="caption" color="textSecondary">
                      {r.detail}
                    </Text>
                  </View>
                  <Chip
                    label={STAGE[r.stage]}
                    tone={done ? 'success' : 'warning'}
                  />
                </View>
                <View style={styles.dots}>
                  <LevelDots level={r.stage} total={4} />
                </View>
              </Card>
            );
          })
        ) : (
          <EmptyState
            icon={Gift}
            title="No rewards yet"
            message="Approved milestones and verified results earn rewards."
          />
        )}
      </LoadState>
      <Note tone="warning">
        Cash rewards are paid by IST outside this app. Here you only see their
        status.
      </Note>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  flex: { flex: 1 },
  dots: { marginTop: t.space.md },
}));
