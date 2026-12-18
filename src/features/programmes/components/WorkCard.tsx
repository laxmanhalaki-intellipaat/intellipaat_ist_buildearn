import React from 'react';
import { Clock } from 'lucide-react-native';
import { View } from 'react-native';
import type { WorkItem } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Avatar, Chip, Text, Touchable } from '@ui';
import { TrackTag } from './Pills';

type Props = {
  item: WorkItem;
  onPress: () => void;
  /** fixed width in a horizontal list (Home), else full width */
  width?: number;
};

/** "Your active work" card: track colour on top, progress, mentor (prototype workCard / simCardMine). */
export function WorkCard({ item, onPress, width }: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const build = item.track === 'BUILD';
  const accent = build ? colors.build : colors.run;
  const pct = item.total ? Math.round((item.done / item.total) * 100) : 0;
  return (
    <Touchable
      onPress={onPress}
      style={[
        styles.card,
        { borderTopColor: accent },
        width ? { width } : null,
      ]}
      accessibilityLabel={`${item.title}, ${item.done} of ${item.total} ${item.unit}`}
      testID={`work.${item.id}`}
    >
      <View style={styles.row}>
        <TrackTag track={item.track} />
        <View style={styles.flex} />
        {item.badge === 'Just started' ? (
          <Chip label="Just started" tone="solidPrimary" />
        ) : item.badge ? (
          <Chip label={item.badge} tone="warning" />
        ) : (
          <Text variant="caption" color="textSecondary">
            {item.mode}
          </Text>
        )}
      </View>
      <Text variant="cardTitleLarge" numberOfLines={2}>
        {item.title}
      </Text>
      <Text variant="caption" color="textSecondary" numberOfLines={1}>
        {item.now}
      </Text>
      <View style={styles.progressRow}>
        <Text variant="caption" color="textSecondary" style={styles.flex}>
          {item.done} of {item.total} {item.unit}
        </Text>
        <Text variant="captionStrong">{pct}%</Text>
      </View>
      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            { width: `${Math.max(pct, 3)}%`, backgroundColor: accent },
          ]}
        />
      </View>
      {item.kind === 'simulation' ? (
        <View style={styles.mentor}>
          {item.mentor ? (
            <>
              <Avatar
                initials={item.mentor.initials}
                size={20}
                gradient={[item.mentor.color, item.mentor.color]}
              />
              <Text variant="caption" color="textSecondary">
                Mentor: <Text variant="captionStrong">{item.mentor.name}</Text>
              </Text>
            </>
          ) : (
            <>
              <Clock size={13} color={colors.textSecondary} />
              <Text variant="caption" color="textSecondary">
                Mentor being assigned
              </Text>
            </>
          )}
        </View>
      ) : null}
    </Touchable>
  );
}

const useStyles = makeStyles(t => ({
  card: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radii.lg,
    padding: t.space.lg,
    borderTopWidth: 3,
    gap: 2,
    ...t.shadows.card,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  flex: { flex: 1 },
  progressRow: { flexDirection: 'row', marginTop: t.space.md },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: t.colors.progressTrack,
    overflow: 'hidden',
    marginTop: 6,
  },
  fill: { height: '100%', borderRadius: 4 },
  mentor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: t.space.md,
  },
}));
