import React, { useEffect, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { Bookmark } from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetMyWorkQuery,
  useGetOpportunitiesQuery,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  EmptyState,
  LoadState,
  Screen,
  SectionHeader,
  Text,
  UnderlineTabs,
} from '@ui';
import { CompletedList } from '../../components/CompletedList';
import { FaqSection, HowItWorks } from '../../components/HowItWorks';
import { OpportunityCard } from '../../components/OpportunityCard';
import { WorkCard } from '../../components/WorkCard';
import { useOpportunityActions } from '../../hooks/useOpportunityActions';

type Tab = 'mine' | 'open' | 'saved' | 'how';
type BuildRoute = RouteProp<
  { BuildTab: { tab?: Tab } | undefined },
  'BuildTab'
>;

const INTRO: Record<Tab, string> = {
  mine: 'Projects you have joined. Open one to see your tasks and team.',
  open: 'Projects you can join right now. Pick one and apply.',
  saved: 'Projects you bookmarked to look at later.',
  how: 'How BUILD works, in 4 simple steps.',
};

/** BUILD tab: My projects · Open projects · Saved · How it works (prototype `build`). */
export function BuildScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const route = useRoute<BuildRoute>();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'mine');
  const work = useGetMyWorkQuery('BUILD');
  const opps = useGetOpportunitiesQuery({ track: 'BUILD' });
  const { open, toggleSave } = useOpportunityActions();
  useRefetchOnFocus(work.refetch);

  // a link asked for a tab (e.g. "See open projects")
  useEffect(() => {
    const wanted = route.params?.tab;
    if (wanted) {
      setTab(wanted);
      navigation.setParams({ tab: undefined } as never);
    }
  }, [route.params?.tab, navigation]);

  const all = opps.data ?? [];
  const saved = all.filter(o => o.saved);
  const mineCount =
    (work.data?.active.length ?? 0) + (work.data?.completed.length ?? 0);
  const list = tab === 'saved' ? saved : all;

  const pull = usePullToRefresh(() =>
    Promise.all([work.refetch(), opps.refetch()]),
  );

  return (
    <Screen
      edges={[]}
      header={
        <UnderlineTabs
          scrollable
          countStyle="neutral"
          tabs={[
            {
              key: 'mine',
              label: 'My projects',
              count: mineCount || undefined,
            },
            {
              key: 'open',
              label: 'Open projects',
              count: all.length || undefined,
            },
            { key: 'saved', label: 'Saved', count: saved.length || undefined },
            { key: 'how', label: 'How it works' },
          ]}
          active={tab}
          onChange={setTab}
          testID="build.tabs"
        />
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="build.screen"
    >
      <Text variant="body" color="textSecondary">
        {INTRO[tab]}
      </Text>

      {tab === 'mine' ? (
        <LoadState
          loading={work.isLoading}
          error={work.error ? apiErrorMessage(work.error) : null}
          onRetry={work.refetch}
        >
          {work.data?.active.map(w => (
            <WorkCard
              key={w.id}
              item={w}
              onPress={() =>
                navigation.navigate('Project', { projectId: w.id })
              }
            />
          ))}
          <SectionHeader
            title={`Completed · ${work.data?.completed.length ?? 0}`}
          />
          <CompletedList
            items={work.data?.completed ?? []}
            onPress={() => navigation.navigate('Passport')}
          />
        </LoadState>
      ) : null}

      {tab === 'open' || tab === 'saved' ? (
        <LoadState
          loading={opps.isLoading}
          error={opps.error ? apiErrorMessage(opps.error) : null}
          onRetry={opps.refetch}
          skeleton={[260, 260]}
        >
          {list.length ? (
            list.map(o => (
              <OpportunityCard
                key={o.id}
                item={o}
                onPress={() => open(o.id)}
                onToggleSave={() => toggleSave(o)}
              />
            ))
          ) : (
            <EmptyState
              icon={Bookmark}
              title="Nothing saved yet"
              message="Tap the bookmark on any project to save it."
            />
          )}
        </LoadState>
      ) : null}

      {tab === 'how' ? (
        <View style={styles.how}>
          <HowItWorks track="BUILD" onExplore={() => setTab('open')} />
          <FaqSection track="BUILD" />
        </View>
      ) : null}
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  how: { gap: t.space.xl },
}));
