import React from 'react';
import { ChevronRight, Clock } from 'lucide-react-native';
import { View } from 'react-native';
import type { Simulation } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Card, Chip, Text, Touchable } from '@ui';

type Props = { item: Simulation; onPress: () => void };

/** A simulation in Explore: Preview (not started) or Continue (prototype simTile). */
export function SimulationTile({ item, onPress }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const started = item.state !== 'not_started';
  return (
    <Touchable onPress={onPress} testID={`sim.${item.id}`}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <Chip label={item.domain} tone="run" />
          <View style={styles.flex} />
          {item.state === 'in_progress' ? (
            <Chip label="In progress" tone="warning" />
          ) : null}
          {item.state === 'completed' ? (
            <Chip label="Completed" tone="success" />
          ) : null}
        </View>
        <Text variant="cardTitleLarge" style={styles.title}>
          {item.title}
        </Text>
        <Text variant="body" color="textSecondary">
          {item.summary}
        </Text>
        <View style={styles.meta}>
          <Clock size={13} color={colors.textSecondary} />
          <Text variant="caption" color="textSecondary">
            {item.duration}
          </Text>
          <Text variant="caption" color="textSecondary">
            {item.level}
          </Text>
          <View style={styles.flex} />
          <Text variant="label" color="run">
            {started ? 'Continue' : 'Preview'}
          </Text>
          <ChevronRight size={14} color={colors.run} />
        </View>
      </Card>
    </Touchable>
  );
}

const useStyles = makeStyles(t => ({
  card: { gap: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  flex: { flex: 1 },
  title: { marginTop: t.space.sm },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: t.space.sm,
  },
}));
