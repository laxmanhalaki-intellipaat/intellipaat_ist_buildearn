import React, { useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { CalendarDays, ChevronRight, Send } from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetApplicationsQuery,
  type Track,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  EmptyState,
  HeaderBar,
  IconTile,
  LoadState,
  Screen,
  Text,
  Touchable,
  UnderlineTabs,
} from '@ui';
import { StatusPill } from '../../components/Pills';
import { COVERS } from '../../utils/display';

/** Me → Your applications, by track (prototype `apps`). */
export function ApplicationsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const q = useGetApplicationsQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [track, setTrack] = useState<Track>('BUILD');
  const all = q.data ?? [];
  const list = all.filter(o => o.track === track);

  return (
    <Screen
      header={
        <>
          <HeaderBar
            title="Your applications"
            onBack={navigation.goBack}
            flush
          />
          <UnderlineTabs
            countStyle="neutral"
            tabs={(['BUILD', 'RUN'] as Track[]).map(t => ({
              key: t,
              label: t,
              count: all.filter(o => o.track === t).length || undefined,
            }))}
            active={track}
            onChange={setTrack}
            testID="apps.tabs"
          />
        </>
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="applications.screen"
    >
      <Text variant="body" color="textSecondary">
        Projects and programmes you have applied to.
      </Text>
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
      >
        {list.length ? (
          <>
            {list.map(o => (
              <Touchable
                key={o.id}
                onPress={() => navigation.navigate('Opportunity', { id: o.id })}
                testID={`app.${o.id}`}
              >
                <Card>
                  <View style={styles.row}>
                    <IconTile
                      icon={COVERS[o.cover].icon}
                      tone={o.track === 'BUILD' ? 'secondary' : 'success'}
                    />
                    <View style={styles.flex}>
                      <Text variant="cardTitle">{o.title}</Text>
                      <Text variant="caption" color="textSecondary">
                        {o.category} · {o.participation}
                      </Text>
                    </View>
                    {o.application ? (
                      <StatusPill status={o.application} />
                    ) : null}
                  </View>
                  <View style={styles.foot}>
                    <CalendarDays size={13} color={colors.textSecondary} />
                    <Text
                      variant="caption"
                      color="textSecondary"
                      style={styles.flex}
                    >
                      Apply by {o.applyBy}
                    </Text>
                    <Text variant="label" color="primary">
                      View
                    </Text>
                    <ChevronRight size={14} color={colors.primary} />
                  </View>
                </Card>
              </Touchable>
            ))}
            <Text variant="caption" color="textSecondary">
              We will notify you when the programme team decides.
            </Text>
          </>
        ) : (
          <View style={styles.empty}>
            <EmptyState
              icon={Send}
              title="No applications yet"
              message={`Apply to a ${track} ${
                track === 'BUILD' ? 'project' : 'programme'
              } and follow it here.`}
            />
            <Button
              label={`Explore ${track}`}
              variant="primaryOutline"
              size="sm"
              onPress={() =>
                track === 'BUILD'
                  ? navigation.navigate('Main', {
                      screen: 'BuildTab',
                      params: { tab: 'open' },
                    })
                  : navigation.navigate('Main', {
                      screen: 'RunTab',
                      params: { tab: 'explore' },
                    })
              }
            />
          </View>
        )}
      </LoadState>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space.md },
  flex: { flex: 1 },
  foot: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: t.space.md,
    paddingTop: t.space.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.border,
  },
  empty: { alignItems: 'center', gap: t.space.md },
}));
