import React, { useMemo, useRef } from 'react';
import { useNavigation } from '@react-navigation/native';
import { ChevronRight, Compass, Upload, Zap } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import {
  OpportunityCard,
  WorkCard,
  useOpportunityActions,
} from '@features/programmes';
import { SubmitMilestoneSheet } from '@features/workspace';
import { useAppLink } from '@hooks/useAppLink';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetHomeQuery,
  type Milestone,
  type NextStep,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  DateTile,
  LinkButton,
  LoadState,
  ProgressBar,
  Screen,
  SectionHeader,
  Text,
  Touchable,
  type SheetRef,
} from '@ui';

export function greeting(hour = new Date().getHours()) {
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

/** Home tab (prototype `home`): next step, active work, coming up, open now. */
export function HomeScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const openLink = useAppLink();
  const { open, toggleSave } = useOpportunityActions();
  const q = useGetHomeQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const submitSheet = useRef<SheetRef>(null);
  const h = q.data;

  const milestone = useMemo<Milestone | null>(
    () =>
      h?.nextStep.kind === 'submit'
        ? {
            id: h.nextStep.milestoneId,
            title: h.nextStep.milestoneTitle,
            due: h.nextStep.dueLabel,
            state: 'current',
            brief: '',
            feedback: null,
          }
        : null,
    [h?.nextStep],
  );

  return (
    <Screen
      edges={[]}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="home.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[56, 190, 150, 200]}
      >
        {h ? (
          <>
            <View style={styles.hello}>
              <Text variant="body" color="textSecondary">
                {h.seasonLabel}
              </Text>
              <Text
                variant="display"
                accessibilityRole="header"
                testID="home.greeting"
              >
                {greeting()}, {h.firstName}
              </Text>
            </View>

            <NextStepCard
              step={h.nextStep}
              onSubmit={() => submitSheet.current?.present()}
              onTasks={projectId =>
                navigation.navigate('Project', { projectId, section: 'tasks' })
              }
              onExplore={() =>
                navigation.navigate('Main', {
                  screen: 'BuildTab',
                  params: { tab: 'open' },
                })
              }
            />

            <SectionHeader
              title="Your active work"
              right={
                <LinkButton
                  label="See all"
                  onPress={() =>
                    navigation.navigate('Main', {
                      screen: 'BuildTab',
                      params: { tab: 'mine' },
                    })
                  }
                />
              }
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.bleed}
              contentContainerStyle={styles.hs}
            >
              {h.active.map(w => (
                <WorkCard
                  key={w.id}
                  item={w}
                  width={250}
                  onPress={() =>
                    w.kind === 'project'
                      ? navigation.navigate('Project', { projectId: w.id })
                      : navigation.navigate('Simulation', { id: w.id })
                  }
                />
              ))}
            </ScrollView>

            <SectionHeader title="Coming up" />
            <Card style={styles.list}>
              {h.upcoming.map((u, i) => (
                <Touchable
                  key={u.id}
                  onPress={() => openLink(u.link)}
                  style={[
                    styles.row,
                    i < h.upcoming.length - 1 && styles.divider,
                  ]}
                  accessibilityLabel={`${u.day} ${u.month}, ${u.title}, ${u.subtitle}`}
                  testID={`upcoming.${u.id}`}
                >
                  <DateTile day={u.day} month={u.month} />
                  <View style={styles.flex}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {u.title}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {u.subtitle}
                    </Text>
                  </View>
                  <ChevronRight size={16} color={colors.textMuted} />
                </Touchable>
              ))}
            </Card>

            {h.featured ? (
              <>
                <SectionHeader
                  title="Open now"
                  right={
                    <LinkButton
                      label="Explore"
                      onPress={() =>
                        navigation.navigate('Main', {
                          screen: 'BuildTab',
                          params: { tab: 'open' },
                        })
                      }
                    />
                  }
                />
                <OpportunityCard
                  item={h.featured}
                  onPress={() => open(h.featured!.id)}
                  onToggleSave={() => toggleSave(h.featured!)}
                />
              </>
            ) : null}

            {h.nextStep.kind === 'submit' ? (
              <SubmitMilestoneSheet
                sheetRef={submitSheet}
                projectId={h.nextStep.projectId}
                milestone={milestone}
                mentorFirstName="Priya"
              />
            ) : null}
          </>
        ) : null}
      </LoadState>
    </Screen>
  );
}

function NextStepCard({
  step,
  onSubmit,
  onTasks,
  onExplore,
}: {
  step: NextStep;
  onSubmit: () => void;
  onTasks: (projectId: string) => void;
  onExplore: () => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Card style={styles.next} testID="home.nextStep">
      <View style={styles.overline}>
        <Zap size={14} color={colors.primary} />
        <Text variant="overline" color="primary">
          Your next step
        </Text>
      </View>
      {step.kind === 'submit' ? (
        <>
          <Text variant="headline">
            Submit your work for "{step.milestoneTitle}"
          </Text>
          <View style={styles.meta}>
            <Text variant="caption" color="textSecondary">
              {step.projectTitle}
            </Text>
            <Text variant="captionStrong" color="warningText">
              Due {step.dueLabel}
            </Text>
          </View>
          <ProgressBar
            value={step.tasksDone / Math.max(step.tasksTotal, 1)}
            width="100%"
            height={8}
            accessibilityLabel={`${step.tasksDone} of ${step.tasksTotal} tasks done`}
          />
          <Text variant="caption" color="textSecondary">
            {step.tasksDone} of {step.tasksTotal} tasks done
          </Text>
          <Button
            label="Submit your work"
            icon={Upload}
            onPress={onSubmit}
            style={styles.cta}
            testID="home.submit"
          />
        </>
      ) : step.kind === 'waiting' ? (
        <>
          <Text variant="headline">Waiting for mentor review</Text>
          <Text variant="body" color="textSecondary">
            You submitted "{step.milestoneTitle}". Keep going with your tasks.
          </Text>
          <Button
            label="View my tasks"
            variant="primaryOutline"
            onPress={() => onTasks(step.projectId)}
            style={styles.cta}
            testID="home.viewTasks"
          />
        </>
      ) : (
        <>
          <Text variant="headline">Find your next project</Text>
          <Text variant="body" color="textSecondary">
            Every milestone is approved. Pick a new project to keep building.
          </Text>
          <Button
            label="Explore BUILD"
            icon={Compass}
            onPress={onExplore}
            style={styles.cta}
          />
        </>
      )}
    </Card>
  );
}

const useStyles = makeStyles(t => ({
  hello: { gap: 2, paddingTop: t.space.xs },
  next: {
    gap: t.space.sm,
    borderWidth: 1,
    borderColor: t.colors.primaryBorder,
  },
  overline: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  meta: { flexDirection: 'row', gap: 10 },
  cta: { height: 48, borderRadius: t.radii.md, marginTop: t.space.sm },
  bleed: { marginHorizontal: -t.layout.screenPaddingX, flexGrow: 0 },
  hs: {
    gap: t.space.md,
    paddingHorizontal: t.layout.screenPaddingX,
    paddingBottom: 6,
    paddingTop: 2,
  },
  list: { paddingVertical: t.space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 12,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  flex: { flex: 1 },
}));
