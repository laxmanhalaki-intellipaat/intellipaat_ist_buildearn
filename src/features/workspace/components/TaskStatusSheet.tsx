import React, { type RefObject } from 'react';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import {
  apiErrorMessage,
  useSetTaskStatusMutation,
  type ProjectTask,
  type TaskStatus,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Sheet, Text, Touchable, toast, type SheetRef } from '@ui';

const STATUSES: TaskStatus[] = [
  'To do',
  'In progress',
  'Waiting for review',
  'Done',
];

type Props = {
  sheetRef: RefObject<SheetRef | null>;
  projectId: string;
  task: ProjectTask | null;
};

/** Move a task between To do / In progress / Waiting for review / Done (prototype `task`). */
export function TaskStatusSheet({ sheetRef, projectId, task }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [setStatus] = useSetTaskStatusMutation();

  const pick = async (status: TaskStatus) => {
    if (!task) return;
    sheetRef.current?.dismiss();
    if (status === task.status) return;
    try {
      await setStatus({ projectId, taskId: task.id, status }).unwrap();
      toast.success(`Moved to ${status}`);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Sheet ref={sheetRef} testID="taskStatus.sheet">
      {task ? (
        <View style={styles.col}>
          <View>
            <Text variant="headline">{task.title}</Text>
            <Text variant="body" color="textSecondary">
              Due {task.due} · {task.priority} priority
            </Text>
          </View>
          {STATUSES.map(s => {
            const on = s === task.status;
            return (
              <Touchable
                key={s}
                onPress={() => pick(s)}
                style={[styles.option, on && styles.optionOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                testID={`taskStatus.${s}`}
              >
                <Text variant="bodyStrong" style={styles.flex}>
                  {s}
                </Text>
                {on ? <Check size={18} color={colors.primary} /> : null}
              </Touchable>
            );
          })}
        </View>
      ) : null}
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.md },
  flex: { flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: t.colors.border,
  },
  optionOn: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.primarySoft,
  },
}));
