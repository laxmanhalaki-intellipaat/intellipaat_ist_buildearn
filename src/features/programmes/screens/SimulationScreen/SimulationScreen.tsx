import React, { useRef, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import {
  CalendarDays,
  Clock,
  Download,
  FileText,
  MessageSquare,
} from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetSimulationQuery,
  type SimTask,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Avatar,
  Button,
  Card,
  Chip,
  Gradient,
  HeaderBar,
  IconButton,
  IconTile,
  LoadState,
  Note,
  Screen,
  SectionHeader,
  StepDot,
  Text,
  toast,
  type SheetRef,
} from '@ui';
import { SimTaskSheet } from '../../components/SimTaskSheet';

type SimRoute = RouteProp<{ Simulation: { id: string } }, 'Simulation'>;

const TASK_NOTE: Record<SimTask['state'], (t: SimTask) => string> = {
  done: () => 'Done',
  current: t => (t.dueLabel ? `Ready now · Due ${t.dueLabel}` : 'Ready now'),
  review: () => 'Waiting for mentor review',
  locked: () => 'Unlocks later',
};

/** One simulation: brief, tasks (Start), files, submissions, mentor (prototype `sim` / genSim). */
export function SimulationScreen() {
  const styles = useStyles();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation();
  const { id } = useRoute<SimRoute>().params;
  const q = useGetSimulationQuery(id);
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [task, setTask] = useState<SimTask | null>(null);
  const taskSheet = useRef<SheetRef>(null);
  const s = q.data;

  const startTask = (t: SimTask) => {
    setTask(t);
    taskSheet.current?.present();
  };

  return (
    <Screen
      header={
        <HeaderBar
          title={s?.title ?? 'Simulation'}
          onBack={navigation.goBack}
        />
      }
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="simulation.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
      >
        {s ? (
          <>
            <Gradient colors={gradients.simulation} style={styles.brief}>
              <Text variant="caption" color="onMediaMuted">
                {s.weekLabel}
              </Text>
              <Text
                variant="bodyLargeRelaxed"
                color="onMedia"
                style={styles.briefText}
              >
                {s.brief}
              </Text>
              <View style={styles.briefMeta}>
                <Text variant="caption" color="onMediaMuted">
                  {s.tasksDone} of {s.tasksTotal} tasks done
                </Text>
                <Text variant="caption" color="onMediaMuted">
                  Mentor: {s.mentor?.name ?? 'Being assigned'}
                </Text>
              </View>
            </Gradient>

            <SectionHeader
              title="Your tasks"
              right={
                <Text variant="caption" color="textSecondary">
                  {s.tasksDone} of {s.tasksTotal} done
                </Text>
              }
            />
            <Card style={styles.list}>
              {s.tasks.map((t, i) => (
                <View
                  key={t.id}
                  style={[styles.row, i < s.tasks.length - 1 && styles.divider]}
                  testID={`simTask.${t.index}`}
                >
                  <StepDot
                    state={
                      t.state === 'done'
                        ? 'done'
                        : t.state === 'locked'
                        ? 'locked'
                        : t.state
                    }
                    number={t.index + 1}
                  />
                  <View style={styles.flex}>
                    <Text variant="bodyStrong">{t.title}</Text>
                    <Text variant="caption" color="textSecondary">
                      {TASK_NOTE[t.state](t)}
                    </Text>
                  </View>
                  {t.state === 'current' ? (
                    <Button
                      label="Start"
                      size="sm"
                      onPress={() => startTask(t)}
                      testID={`simTask.${t.index}.start`}
                    />
                  ) : null}
                </View>
              ))}
            </Card>

            <SectionHeader
              title="Files to download"
              subtitle="Provided by IST. Use these to complete your tasks."
            />
            <Card style={styles.list}>
              {s.files.map((f, i) => (
                <View
                  key={f.id}
                  style={[styles.row, i < s.files.length - 1 && styles.divider]}
                >
                  <IconTile icon={FileText} tone="success" size={36} />
                  <View style={styles.flex}>
                    <Text variant="bodyStrong" numberOfLines={1}>
                      {f.name}
                    </Text>
                    <Text variant="caption" color="textSecondary">
                      {f.size} · Sample data
                    </Text>
                  </View>
                  <IconButton
                    icon={Download}
                    accessibilityLabel={`Download ${f.name}`}
                    onPress={() =>
                      toast.success('Downloading sample file', {
                        icon: Download,
                      })
                    }
                  />
                </View>
              ))}
            </Card>

            <SectionHeader
              title="Your submissions"
              subtitle="What you have sent for each task."
            />
            <Card style={styles.list}>
              {s.submissions.length ? (
                s.submissions.map((x, i) => (
                  <View
                    key={x.id}
                    style={[
                      styles.row,
                      styles.top,
                      i < s.submissions.length - 1 && styles.divider,
                    ]}
                  >
                    <IconTile
                      icon={
                        x.content.startsWith('Answer')
                          ? MessageSquare
                          : FileText
                      }
                      tone={
                        x.status === 'Waiting for review'
                          ? 'secondary'
                          : 'success'
                      }
                      size={34}
                    />
                    <View style={styles.flex}>
                      <Text variant="caption" color="textSecondary">
                        Task {x.taskIndex}
                      </Text>
                      <Text variant="bodyStrong">{x.taskTitle}</Text>
                      <Text
                        variant="caption"
                        color="textSecondary"
                        numberOfLines={2}
                      >
                        {x.content}
                      </Text>
                    </View>
                    <Chip
                      label={x.status}
                      tone={
                        x.status === 'Waiting for review'
                          ? 'secondary'
                          : 'success'
                      }
                    />
                  </View>
                ))
              ) : (
                <Text
                  variant="body"
                  color="textSecondary"
                  style={styles.emptyRow}
                >
                  Nothing submitted yet. Use Start on a task to send your work.
                </Text>
              )}
            </Card>

            <SectionHeader
              title="Your mentor"
              right={s.mentor ? <Chip label="Assigned" tone="success" /> : null}
            />
            {s.mentor ? (
              <Card style={styles.gap}>
                <View style={styles.mentor}>
                  <Avatar
                    initials={s.mentor.initials}
                    size={44}
                    gradient={[s.mentor.color, s.mentor.color]}
                  />
                  <View style={styles.flex}>
                    <Text variant="cardTitle">{s.mentor.name}</Text>
                    <Text variant="caption" color="textSecondary">
                      {s.mentor.role}
                    </Text>
                  </View>
                </View>
                <View style={styles.mentorActions}>
                  <Button
                    label="Message"
                    icon={MessageSquare}
                    variant="outline"
                    size="sm"
                    style={styles.flex}
                    onPress={() => navigation.navigate('Reviews')}
                  />
                  {s.nextMeeting ? (
                    <Button
                      label={s.nextMeeting}
                      icon={CalendarDays}
                      size="sm"
                      style={styles.flex}
                      onPress={() =>
                        toast.success('Added to your calendar', {
                          icon: CalendarDays,
                        })
                      }
                    />
                  ) : null}
                </View>
                {s.mentorNote ? <Note>{s.mentorNote}</Note> : null}
              </Card>
            ) : (
              <Card style={styles.waiting}>
                <Clock size={16} color={colors.textSecondary} />
                <Text variant="body" color="textSecondary" style={styles.flex}>
                  A business mentor will be assigned within 1 working day.
                  Finish task 1 in the meantime.
                </Text>
              </Card>
            )}

            <SimTaskSheet
              sheetRef={taskSheet}
              simulationId={s.id}
              task={task}
              total={s.tasksTotal}
            />
          </>
        ) : null}
      </LoadState>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  brief: { borderRadius: t.radii.lg, padding: t.space.lg },
  briefText: { marginTop: t.space.sm },
  briefMeta: { flexDirection: 'row', gap: 14, marginTop: t.space.md },
  list: { paddingVertical: t.space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 13,
  },
  top: { alignItems: 'flex-start' },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  flex: { flex: 1 },
  emptyRow: { paddingVertical: 13 },
  gap: { gap: t.space.md },
  mentor: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  mentorActions: { flexDirection: 'row', gap: t.space.sm },
  waiting: { flexDirection: 'row', alignItems: 'flex-start', gap: 10 },
}));
