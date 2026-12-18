import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import { apiErrorMessage, useGetSkillsQuery } from '@services/api/earn';
import { HeaderBar, LoadState, Screen, Text } from '@ui';
import { SkillRows } from '../../components/SkillRows';

/** Me → My skills (prototype `skills`). */
export function SkillsScreen() {
  const navigation = useNavigation();
  const q = useGetSkillsQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  return (
    <Screen
      header={<HeaderBar title="My skills" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="skills.screen"
    >
      <Text variant="body" color="textSecondary">
        Scores come only from work your mentor has reviewed.
      </Text>
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[320]}
      >
        {q.data ? <SkillRows skills={q.data} /> : null}
      </LoadState>
    </Screen>
  );
}
