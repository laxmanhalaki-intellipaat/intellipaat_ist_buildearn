import React, { useEffect, useRef, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { Check, Plus, Upload, Video } from 'lucide-react-native';
import { View } from 'react-native';
import { TrackTag } from '@features/programmes';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetProjectQuery,
  type Milestone,
  type Project,
  type ProjectSection,
  type ProjectTask,
} from '@services/api/earn';
import { openExternal } from '@services/links/openLink';
import { makeStyles, useTheme } from '@theme';
import {
  Avatar,
  Button,
  Card,
  Chip,
  FilterChips,
  HeaderBar,
  LinkButton,
  LoadState,
  Note,
  ProgressBar,
  Screen,
  SectionHeader,
  StepDot,
  Text,
  Touchable,
  type SheetRef,
} from '@ui';
import { InviteSheet } from '../../components/InviteSheet';
import { SubmitMilestoneSheet } from '../../components/SubmitMilestoneSheet';
import { TaskStatusSheet } from '../../components/TaskStatusSheet';

type ProjectRoute = RouteProp<
  { Project: { projectId: string; section?: ProjectSection } },
  'Project'
>;

const SECTIONS: { key: ProjectSection; label: string }[] = [
  { key: 'overview', label: 'Overview' },
  { key: 'tasks', label: 'Tasks' },
  { key: 'milestones', label: 'Milestones' },
  { key: 'team', label: 'Team' },
  { key: 'mentor', label: 'Mentor' },
];

const MEETING_URL = 'https://meet.google.com/ist-byte-review';

/** Project workspace (prototype `project`): Overview · Tasks · Milestones · Team · Mentor. */
export function ProjectScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const { projectId, section } = useRoute<ProjectRoute>().params;
  const [tab, setTab] = useState<ProjectSection>(section ?? 'overview');
  const q = useGetProjectQuery(projectId);
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const submitSheet = useRef<SheetRef>(null);
  const taskSheet = useRef<SheetRef>(null);
  const inviteSheet = useRef<SheetRef>(null);
  const [task, setTask] = useState<ProjectTask | null>(null);

  useEffect(() => {
    if (section) setTab(section);
  }, [section]);

  const p = q.data;
  const approved =
    p?.milestones.filter(m => m.state === 'approved').length ?? 0;
  const current = p?.milestones.find(m => m.state === 'current') ?? null;

  const actions = {
    submit: () => submitSheet.current?.present(),
    openTask: (t: ProjectTask) => {
      setTask(t);
      taskSheet.current?.present();
    },
    invite: () => inviteSheet.current?.present(),
    meet: () => openExternal(MEETING_URL),
    reviews: () => navigation.navigate('Reviews'),
    showTasks: () => setTab('tasks'),
  };

  return (
    <Screen
      header={
        <HeaderBar title={p?.title ?? 'Project'} onBack={navigation.goBack} />
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="project.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
      >
        {p ? (
          <>
            <View style={styles.headRow}>
              <TrackTag track={p.track} />
              <Text variant="caption" color="textSecondary">
                {p.teamName}
              </Text>
            </View>
            <View style={styles.progress}>
              <View style={styles.flex}>
                <ProgressBar
                  value={approved / p.milestones.length}
                  tone="secondary"
                  width="100%"
                  height={8}
                  accessibilityLabel={`${approved} of ${p.milestones.length} milestones approved`}
                />
              </View>
              <Text variant="caption" color="textSecondary">
                {approved} of {p.milestones.length} milestones
              </Text>
            </View>
            <FilterChips
              tone="primary"
              size="md"
              chips={SECTIONS}
              active={tab}
              onChange={setTab}
              style={styles.chips}
              contentInset={16}
              testID="project.sections"
            />
            {tab === 'overview' ? (
              <Overview p={p} current={current} actions={actions} />
            ) : null}
            {tab === 'tasks' ? (
              <>
                <TaskList tasks={p.tasks} onPress={actions.openTask} />
                <Text variant="caption" color="textSecondary">
                  Tap a task to change its status.
                </Text>
              </>
            ) : null}
            {tab === 'milestones' ? (
              <Milestones list={p.milestones} onSubmit={actions.submit} />
            ) : null}
            {tab === 'team' ? <Team p={p} onInvite={actions.invite} /> : null}
            {tab === 'mentor' ? <MentorPanel p={p} actions={actions} /> : null}

            <SubmitMilestoneSheet
              sheetRef={submitSheet}
              projectId={p.id}
              milestone={current}
              mentorFirstName={p.mentor.name.split(' ')[0]}
            />
            <TaskStatusSheet
              sheetRef={taskSheet}
              projectId={p.id}
              task={task}
            />
            <InviteSheet sheetRef={inviteSheet} code={p.inviteCode} />
          </>
        ) : null}
      </LoadState>
    </Screen>
  );
}

type Actions = {
  submit: () => void;
  openTask: (t: ProjectTask) => void;
  invite: () => void;
  meet: () => void;
  reviews: () => void;
  showTasks: () => void;
};

function Overview({
  p,
  current,
  actions,
}: {
  p: Project;
  current: Milestone | null;
  actions: Actions;
}) {
  const styles = useStyles();
  const inReview = p.milestones.find(m => m.state === 'review');
  const focus = current ?? inReview;
  return (
    <>
      <Card style={[styles.gapSm, styles.focus]}>
        <Text variant="overline" color="primary">
          {focus ? 'What to do now' : 'All done'}
        </Text>
        <Text variant="headline">
          {focus?.title ?? 'Every milestone is approved'}
        </Text>
        <Text variant="body" color="textSecondary">
          {focus?.brief ?? 'Great work. Get ready for Demo Day.'}
        </Text>
        {current ? (
          <Button
            label="Submit your work"
            icon={Upload}
            onPress={actions.submit}
            style={styles.cta}
            testID="project.submit"
          />
        ) : inReview ? (
          <Chip
            label="Waiting for mentor review"
            tone="secondary"
            style={styles.mt}
          />
        ) : null}
      </Card>
      <SectionHeader
        title="Your tasks"
        right={<LinkButton label="All tasks" onPress={actions.showTasks} />}
      />
      <TaskList tasks={p.tasks.slice(0, 3)} onPress={actions.openTask} />
      <SectionHeader title="Mentor" />
      <Card style={styles.row}>
        <Avatar
          initials={p.mentor.initials}
          size={40}
          gradient={[p.mentor.color, p.mentor.color]}
        />
        <View style={styles.flex}>
          <Text variant="cardTitle">{p.mentor.name}</Text>
          <Text variant="caption" color="textSecondary">
            Next review {p.nextReview}
          </Text>
        </View>
        <Button
          label="Join"
          variant="outline"
          size="sm"
          onPress={actions.meet}
        />
      </Card>
    </>
  );
}

const PRIORITY_TONE = {
  High: 'danger',
  Medium: 'warning',
  Low: 'neutral',
} as const;

function TaskList({
  tasks,
  onPress,
}: {
  tasks: ProjectTask[];
  onPress: (t: ProjectTask) => void;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Card style={styles.list}>
      {tasks.map((t, i) => {
        const done = t.status === 'Done';
        return (
          <Touchable
            key={t.id}
            onPress={() => onPress(t)}
            style={[styles.taskRow, i < tasks.length - 1 && styles.divider]}
            accessibilityLabel={`${t.title}, ${t.status}, due ${t.due}, ${t.priority} priority`}
            testID={`task.${t.id}`}
          >
            <View style={[styles.circle, done && styles.circleDone]}>
              {done ? (
                <Check size={13} color={colors.onPrimary} strokeWidth={3} />
              ) : null}
            </View>
            <View style={styles.flex}>
              <Text
                variant="bodyStrong"
                numberOfLines={1}
                color={done ? 'textSecondary' : 'textPrimary'}
                style={done ? styles.strike : null}
              >
                {t.title}
              </Text>
              <Text variant="caption" color="textSecondary">
                {t.status} · Due {t.due}
              </Text>
            </View>
            <Chip label={t.priority} tone={PRIORITY_TONE[t.priority]} />
          </Touchable>
        );
      })}
    </Card>
  );
}

function Milestones({
  list,
  onSubmit,
}: {
  list: Milestone[];
  onSubmit: () => void;
}) {
  const styles = useStyles();
  return (
    <View testID="project.milestones">
      {list.map((m, k) => {
        const last = k === list.length - 1;
        return (
          <View key={m.id} style={styles.level}>
            {!last ? (
              <View
                style={[styles.line, m.state === 'approved' && styles.lineDone]}
              />
            ) : null}
            <StepDot
              size={44}
              number={k + 1}
              state={
                m.state === 'approved'
                  ? 'done'
                  : m.state === 'current'
                  ? 'current'
                  : m.state === 'review'
                  ? 'review'
                  : 'locked'
              }
            />
            <Card style={[styles.flex, styles.levelCard]}>
              <Text variant="bodyStrong">{m.title}</Text>
              <Text variant="caption" color="textSecondary">
                {m.state === 'approved'
                  ? 'Approved'
                  : m.state === 'review'
                  ? 'Waiting for mentor review'
                  : m.state === 'current'
                  ? `Due ${m.due}`
                  : 'Opens later'}
              </Text>
              {m.state === 'current' ? (
                <Button
                  label="Submit your work"
                  size="sm"
                  onPress={onSubmit}
                  style={styles.mtSm}
                  testID={`milestone.${m.id}.submit`}
                />
              ) : null}
              {m.feedback ? (
                <Note style={styles.mtSm}>{m.feedback}</Note>
              ) : null}
            </Card>
          </View>
        );
      })}
    </View>
  );
}

function Team({ p, onInvite }: { p: Project; onInvite: () => void }) {
  const styles = useStyles();
  return (
    <>
      <Card style={styles.list}>
        {p.team.map((m, i) => (
          <View
            key={m.name}
            style={[styles.taskRow, i < p.team.length - 1 && styles.divider]}
          >
            <Avatar
              initials={m.initials}
              size={36}
              gradient={[m.color, m.color]}
            />
            <View style={styles.flex}>
              <Text variant="bodyStrong">
                {m.name}
                {m.isMe ? (
                  <Text variant="caption" color="textSecondary">
                    {' '}
                    (you)
                  </Text>
                ) : null}
              </Text>
              <Text variant="caption" color="textSecondary">
                {m.role}
              </Text>
            </View>
          </View>
        ))}
      </Card>
      <Button
        label="Invite a teammate"
        icon={Plus}
        variant="primaryOutline"
        onPress={onInvite}
        style={styles.cta}
        testID="project.invite"
      />
      <Text variant="caption" color="textSecondary">
        Team changes need approval from your programme team.
      </Text>
    </>
  );
}

function MentorPanel({ p, actions }: { p: Project; actions: Actions }) {
  const styles = useStyles();
  return (
    <>
      <Card style={styles.row}>
        <Avatar
          initials={p.mentor.initials}
          size={44}
          gradient={[p.mentor.color, p.mentor.color]}
        />
        <View style={styles.flex}>
          <Text variant="cardTitle">{p.mentor.name}</Text>
          <Text variant="caption" color="textSecondary">
            {p.mentor.role}
          </Text>
        </View>
      </Card>
      <Button
        label={`Join ${p.nextReview.split(',')[0]} review`}
        icon={Video}
        onPress={actions.meet}
        style={styles.cta}
      />
      <Button
        label="See review notes"
        variant="outline"
        onPress={actions.reviews}
        style={styles.cta}
      />
    </>
  );
}

const useStyles = makeStyles(t => ({
  flex: { flex: 1 },
  headRow: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
  progress: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: -6,
  },
  chips: { marginHorizontal: -t.layout.screenPaddingX, flexGrow: 0 },
  gapSm: { gap: 6 },
  focus: { borderWidth: 1, borderColor: t.colors.primaryBorder },
  cta: { height: 48, borderRadius: t.radii.md, marginTop: t.space.sm },
  mt: { marginTop: t.space.sm },
  mtSm: { marginTop: t.space.sm, alignSelf: 'flex-start' },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  list: { paddingVertical: t.space.xs },
  taskRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 13,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  circle: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    borderColor: t.colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  circleDone: {
    backgroundColor: t.colors.success,
    borderColor: t.colors.success,
  },
  strike: { textDecorationLine: 'line-through' },
  level: { flexDirection: 'row', gap: 14, paddingBottom: 18 },
  levelCard: { paddingVertical: 12, paddingHorizontal: 14 },
  line: {
    position: 'absolute',
    left: 21,
    top: 44,
    bottom: 0,
    width: 2,
    backgroundColor: t.colors.border,
  },
  lineDone: { backgroundColor: t.colors.secondary },
}));
