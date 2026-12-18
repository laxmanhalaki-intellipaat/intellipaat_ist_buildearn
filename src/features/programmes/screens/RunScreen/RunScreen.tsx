import React, { useEffect, useRef, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import {
  Bookmark,
  FlaskConical,
  Funnel,
  Gift,
  Layers,
  MessageSquare,
  Radar,
  Search,
  Trophy,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetLeadsQuery,
  useGetMyWorkQuery,
  useGetOpportunitiesQuery,
  useGetSimulationsQuery,
  type Simulation,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Card,
  EmptyState,
  FilterChips,
  IconTile,
  LoadState,
  Screen,
  SectionHeader,
  Text,
  Touchable,
  UnderlineTabs,
  type SheetRef,
} from '@ui';
import { CompletedList } from '../../components/CompletedList';
import { FaqSection, HowItWorks } from '../../components/HowItWorks';
import { OpportunityCard } from '../../components/OpportunityCard';
import { SimPreviewSheet } from '../../components/SimPreviewSheet';
import { SimulationTile } from '../../components/SimulationTile';
import { TrackerView } from '../../components/TrackerView';
import { WorkCard } from '../../components/WorkCard';
import { useOpportunityActions } from '../../hooks/useOpportunityActions';

type Tab = 'mine' | 'explore' | 'tracker' | 'how';
type Filter = 'all' | 'prog' | 'sim' | 'chal' | 'saved';
type RunRoute = RouteProp<
  { RunTab: { tab?: Tab; filter?: Filter } | undefined },
  'RunTab'
>;

const INTRO: Record<Tab, string> = {
  mine: 'Programmes you have joined. Open one to continue your tasks.',
  explore: 'Programmes, simulations and challenges you can join right now.',
  tracker:
    'Organisations your team is contacting, from first message to final result.',
  how: 'How RUN works, in 4 simple steps.',
};

/** RUN tab (prototype `run`). */
export function RunScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const route = useRoute<RunRoute>();
  const [tab, setTab] = useState<Tab>(route.params?.tab ?? 'mine');
  const [filter, setFilter] = useState<Filter>(route.params?.filter ?? 'all');
  const [preview, setPreview] = useState<Simulation | null>(null);
  const previewSheet = useRef<SheetRef>(null);

  const work = useGetMyWorkQuery('RUN');
  const opps = useGetOpportunitiesQuery({ track: 'RUN' });
  const sims = useGetSimulationsQuery();
  const leads = useGetLeadsQuery();
  const { open, toggleSave } = useOpportunityActions();
  useRefetchOnFocus(work.refetch);
  useRefetchOnFocus(sims.refetch);

  useEffect(() => {
    const p = route.params;
    if (p?.tab || p?.filter) {
      if (p.tab) setTab(p.tab);
      if (p.filter) setFilter(p.filter);
      navigation.setParams({ tab: undefined, filter: undefined } as never);
    }
  }, [route.params, navigation]);

  const all = opps.data ?? [];
  const programmes = all.filter(o => o.kind === 'programme');
  const challenges = all.filter(o => o.kind === 'challenge');
  const saved = all.filter(o => o.saved);
  const simList = sims.data ?? [];
  const openLeads = (leads.data ?? []).filter(l => !l.result).length;
  const mineCount =
    (work.data?.active.length ?? 0) + (work.data?.completed.length ?? 0);

  const openSim = (s: Simulation) => {
    if (s.state === 'not_started') {
      setPreview(s);
      previewSheet.current?.present();
    } else {
      navigation.navigate('Simulation', { id: s.id });
    }
  };

  const oppCards = (list: typeof all) =>
    list.map(o => (
      <OpportunityCard
        key={o.id}
        item={o}
        onPress={() => open(o.id)}
        onToggleSave={() => toggleSave(o)}
      />
    ));

  const pull = usePullToRefresh(() =>
    Promise.all([
      work.refetch(),
      opps.refetch(),
      sims.refetch(),
      leads.refetch(),
    ]),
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
              label: 'My programmes',
              count: mineCount || undefined,
            },
            {
              key: 'explore',
              label: 'Explore',
              count:
                programmes.length + challenges.length + simList.length ||
                undefined,
            },
            {
              key: 'tracker',
              label: 'Sales Tracker',
              count: openLeads || undefined,
            },
            { key: 'how', label: 'How it works' },
          ]}
          active={tab}
          onChange={setTab}
          testID="run.tabs"
        />
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="run.screen"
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
          {work.data?.active.length ? (
            work.data.active.map(w => (
              <WorkCard
                key={w.id}
                item={w}
                onPress={() => navigation.navigate('Simulation', { id: w.id })}
              />
            ))
          ) : (
            <EmptyState
              icon={FlaskConical}
              title="Nothing in progress"
              message="Start a simulation from Explore. It begins right away."
            />
          )}
          <SectionHeader
            title={`Completed · ${work.data?.completed.length ?? 0}`}
          />
          <CompletedList
            items={work.data?.completed ?? []}
            onPress={() => navigation.navigate('Passport')}
          />
        </LoadState>
      ) : null}

      {tab === 'explore' ? (
        <LoadState
          loading={opps.isLoading || sims.isLoading}
          error={opps.error ? apiErrorMessage(opps.error) : null}
          onRetry={opps.refetch}
          skeleton={[40, 260, 260]}
        >
          <FilterChips
            tone="primary"
            size="md"
            chips={[
              {
                key: 'all' as Filter,
                label: `All ${
                  programmes.length + challenges.length + simList.length
                }`,
              },
              {
                key: 'prog' as Filter,
                label: `Programmes ${programmes.length}`,
              },
              { key: 'sim' as Filter, label: `Simulations ${simList.length}` },
              {
                key: 'chal' as Filter,
                label: `Challenges ${challenges.length}`,
              },
              { key: 'saved' as Filter, label: `Saved ${saved.length}` },
            ]}
            active={filter}
            onChange={setFilter}
            style={styles.chips}
            contentInset={16}
            testID="run.filters"
          />
          {filter === 'saved' ? (
            saved.length ? (
              oppCards(saved)
            ) : (
              <EmptyState
                icon={Bookmark}
                title="Nothing saved yet"
                message="Tap the bookmark on any programme to save it."
              />
            )
          ) : null}
          {filter === 'all' || filter === 'prog' ? (
            <>
              <SectionHeader
                title="Programmes"
                subtitle="Real business work with a team and a mentor."
              />
              {oppCards(programmes)}
            </>
          ) : null}
          {filter === 'all' || filter === 'sim' ? (
            <>
              <SectionHeader
                title="Simulations"
                subtitle="Practise on your own with sample data. Start any time."
              />
              {simList.map(s => (
                <SimulationTile
                  key={s.id}
                  item={s}
                  onPress={() => openSim(s)}
                />
              ))}
            </>
          ) : null}
          {filter === 'all' || filter === 'chal' ? (
            <>
              <SectionHeader
                title="Challenges"
                subtitle="Compete in rounds and get judged by a jury."
              />
              {oppCards(challenges)}
            </>
          ) : null}
        </LoadState>
      ) : null}

      {tab === 'tracker' ? <TrackerView /> : null}

      {tab === 'how' ? (
        <View style={styles.how}>
          <HowItWorks track="RUN" onExplore={() => setTab('explore')} />
          <RunShortcuts
            onSims={() => {
              setFilter('sim');
              setTab('explore');
            }}
            onTracker={() => setTab('tracker')}
          />
          <FaqSection track="RUN" />
        </View>
      ) : null}

      <SimPreviewSheet
        sheetRef={previewSheet}
        simulation={preview}
        onOpen={id => navigation.navigate('Simulation', { id })}
      />
    </Screen>
  );
}

/** "What you can do" grid (prototype runDo). */
function RunShortcuts({
  onSims,
  onTracker,
}: {
  onSims: () => void;
  onTracker: () => void;
}) {
  const styles = useStyles();
  const navigation = useNavigation();
  const items: [LucideIcon, string, () => void][] = [
    [FlaskConical, 'Simulations', onSims],
    [
      Trophy,
      'Challenges',
      () => navigation.navigate('Opportunity', { id: 'r3' }),
    ],
    [
      Search,
      'Discovery',
      () => navigation.navigate('Opportunity', { id: 'r2' }),
    ],
    [Funnel, 'Sales Tracker', onTracker],
    [
      Layers,
      'Operations',
      () => navigation.navigate('Simulation', { id: 's1' }),
    ],
    [Radar, 'My skills', () => navigation.navigate('Skills')],
    [MessageSquare, 'Mentorship', () => navigation.navigate('Reviews')],
    [Gift, 'Rewards', () => navigation.navigate('Rewards')],
  ];
  return (
    <View>
      <SectionHeader title="What you can do" />
      <View style={styles.grid}>
        {items.map(([Icon, label, onPress]) => (
          <Touchable
            key={label}
            onPress={onPress}
            style={styles.cell}
            testID={`run.do.${label}`}
          >
            <Card style={styles.cellCard}>
              <IconTile icon={Icon} tone="run" size={36} />
              <Text variant="bodyStrong">{label}</Text>
            </Card>
          </Touchable>
        ))}
      </View>
    </View>
  );
}

const useStyles = makeStyles(t => ({
  how: { gap: t.space.xl },
  chips: { marginHorizontal: -t.layout.screenPaddingX, flexGrow: 0 },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
    marginTop: t.space.md,
  },
  cell: { width: '48.5%' },
  cellCard: { gap: 10, padding: 14 },
}));
