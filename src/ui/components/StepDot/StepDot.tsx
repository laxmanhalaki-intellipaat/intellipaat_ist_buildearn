import React from 'react';
import { Check, Clock, Lock } from 'lucide-react-native';
import { View } from 'react-native';
import { makeStyles, useTheme } from '@theme';
import { Text } from '../../primitives/Text';

/** done (green ✓) · current (orange ring + number) · review (clock) · locked (lock) · todo (number) */
export type StepState = 'done' | 'current' | 'review' | 'locked' | 'todo';

type Props = {
  state: StepState;
  /** shown on current / todo */
  number?: number;
  /** 30 (task rows) or 44 (milestone path) */
  size?: number;
  testID?: string;
};

/** Numbered step circle (prototype `.sdot` / `.dotl`). */
export function StepDot({ state, number, size = 30, testID }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const icon = Math.round(size * 0.46);
  const box = { width: size, height: size, borderRadius: size / 2 };
  return (
    <View
      style={[styles.dot, box, styles[state]]}
      accessibilityLabel={
        state === 'done'
          ? 'Done'
          : state === 'review'
          ? 'Waiting for review'
          : state === 'locked'
          ? 'Locked'
          : `Step ${number ?? ''}`
      }
      testID={testID}
    >
      {state === 'done' ? (
        <Check size={icon} color={colors.onPrimary} strokeWidth={3} />
      ) : state === 'review' ? (
        <Clock size={icon} color={colors.primary} strokeWidth={2.4} />
      ) : state === 'locked' ? (
        <Lock size={icon - 2} color={colors.textSecondary} strokeWidth={2.2} />
      ) : (
        <Text
          variant={size > 36 ? 'headline' : 'bodyStrong'}
          color={state === 'current' ? 'primary' : 'textSecondary'}
        >
          {number}
        </Text>
      )}
    </View>
  );
}

const useStyles = makeStyles(t => ({
  dot: { alignItems: 'center', justifyContent: 'center' },
  done: { backgroundColor: t.colors.success },
  current: {
    backgroundColor: t.colors.primarySoft,
    borderWidth: 2,
    borderColor: t.colors.primary,
  },
  review: {
    backgroundColor: t.colors.primarySoft,
    borderWidth: 2,
    borderColor: t.colors.primary,
  },
  locked: { backgroundColor: t.colors.surfaceMuted },
  todo: { backgroundColor: t.colors.surfaceMuted },
}));
