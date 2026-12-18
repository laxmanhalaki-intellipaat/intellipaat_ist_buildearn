import React from 'react';
import { Award, ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';
import type { CompletedItem } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Card, IconTile, Text, Touchable } from '@ui';

type Props = { items: CompletedItem[]; onPress: () => void };

/** Finished projects / programmes with what they earned (opens the Passport). */
export function CompletedList({ items, onPress }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      {items.map((d, i) => (
        <Touchable
          key={d.id}
          onPress={onPress}
          style={[styles.row, i < items.length - 1 && styles.divider]}
          accessibilityLabel={`${d.title}, ${d.subtitle}, ${d.outcome}`}
          testID={`completed.${d.id}`}
        >
          <IconTile icon={Award} tone="success" size={36} />
          <View style={styles.flex}>
            <Text variant="bodyStrong">{d.title}</Text>
            <Text variant="caption" color="textSecondary">
              {d.subtitle}
            </Text>
            <Text variant="captionStrong" color="successText">
              {d.outcome}
            </Text>
          </View>
          <ChevronRight size={16} color={colors.textMuted} />
        </Touchable>
      ))}
    </Card>
  );
}

const useStyles = makeStyles(t => ({
  card: { paddingVertical: t.space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 13,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  flex: { flex: 1 },
}));
