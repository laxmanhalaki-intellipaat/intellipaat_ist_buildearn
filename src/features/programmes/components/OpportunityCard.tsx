import React from 'react';
import {
  ArrowRight,
  Bookmark,
  CalendarDays,
  Clock,
  Users,
} from 'lucide-react-native';
import { View } from 'react-native';
import type { Opportunity } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Chip, Gradient, Text, Touchable } from '@ui';
import { COVERS } from '../utils/display';
import { StatusPill } from './Pills';

type Props = {
  item: Opportunity;
  onPress: () => void;
  onToggleSave: () => void;
};

/** Cover · category + status · title · summary · facts · "Apply by …  View →" (prototype oppCard). */
export function OpportunityCard({ item, onPress, onToggleSave }: Props) {
  const styles = useStyles();
  const { colors, gradients } = useTheme();
  const cover = COVERS[item.cover];
  const Icon = cover.icon;
  const build = item.track === 'BUILD';
  return (
    <Touchable
      onPress={onPress}
      style={styles.card}
      accessibilityLabel={`${item.track} ${item.category}: ${item.title}`}
      testID={`opp.${item.id}`}
    >
      <Gradient colors={gradients[cover.gradient]} style={styles.cover}>
        <Icon size={44} color={colors.onMediaSolid} strokeWidth={1.5} />
        <Chip
          label={item.track}
          tone={build ? 'build' : 'run'}
          style={[styles.coverTag, styles.solid]}
        />
        <Touchable
          onPress={onToggleSave}
          hitSlop={6}
          style={[styles.save, styles.solid]}
          accessibilityLabel={
            item.saved ? 'Remove from saved' : 'Save for later'
          }
          accessibilityState={{ selected: item.saved }}
          testID={`opp.${item.id}.save`}
        >
          <Bookmark
            size={16}
            color={item.saved ? colors.primary : colors.onMediaSolidText}
            fill={item.saved ? colors.primary : 'none'}
          />
        </Touchable>
      </Gradient>
      <View style={styles.body}>
        <View style={styles.row}>
          <Chip label={item.category} tone="outline" />
          <StatusPill status={item.application ?? item.status} />
        </View>
        <Text variant="cardTitleLarge">{item.title}</Text>
        <Text variant="body" color="textSecondary" numberOfLines={2}>
          {item.summary}
        </Text>
        <View style={styles.facts}>
          <View style={styles.fact}>
            <Clock size={14} color={colors.textSecondary} />
            <Text variant="caption" color="textSecondary">
              {item.duration}
            </Text>
          </View>
          <View style={styles.fact}>
            <Users size={14} color={colors.textSecondary} />
            <Text variant="caption" color="textSecondary">
              {item.participation}
            </Text>
          </View>
        </View>
      </View>
      <View style={styles.footer}>
        <View style={styles.fact}>
          <CalendarDays size={14} color={colors.textSecondary} />
          <Text variant="caption" color="textSecondary">
            Apply by {item.applyBy}
          </Text>
        </View>
        <View style={styles.fact}>
          <Text variant="label" color="textLink">
            View
          </Text>
          <ArrowRight size={14} color={colors.textLink} />
        </View>
      </View>
    </Touchable>
  );
}

const useStyles = makeStyles(t => ({
  card: {
    backgroundColor: t.colors.surface,
    borderRadius: t.radii.lg,
    overflow: 'hidden',
    ...t.shadows.card,
    ...(t.isDark ? { borderWidth: 1, borderColor: t.colors.border } : null),
  },
  cover: { height: 128, alignItems: 'center', justifyContent: 'center' },
  coverTag: { position: 'absolute', top: 12, left: 12 },
  solid: { backgroundColor: t.colors.onMediaSolid },
  save: {
    position: 'absolute',
    top: 10,
    right: 10,
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: { padding: t.space.lg, gap: t.space.sm },
  row: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  facts: { flexDirection: 'row', gap: 14, flexWrap: 'wrap' },
  fact: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: t.space.lg,
    paddingVertical: t.space.md,
    borderTopWidth: 1,
    borderTopColor: t.colors.divider,
  },
}));
