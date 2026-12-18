import React from 'react';
import { View } from 'react-native';
import type { Skill } from '@services/api/earn';
import { makeStyles } from '@theme';
import { Card, Chip, ProgressBar, Text } from '@ui';

/** Skill list: score /100 with a green bar, or a pill when not scored yet. */
export function SkillRows({ skills }: { skills: Skill[] }) {
  const styles = useStyles();
  return (
    <Card style={styles.card}>
      {skills.map((s, i) => (
        <View
          key={s.name}
          style={[styles.row, i < skills.length - 1 && styles.divider]}
          testID={`skill.${s.name}`}
        >
          <View style={styles.head}>
            <Text variant="bodyStrong" style={styles.flex}>
              {s.name}
            </Text>
            {s.score != null ? (
              <Text variant="bodyStrong">
                {s.score}
                <Text variant="caption" color="textSecondary">
                  /100
                </Text>
              </Text>
            ) : (
              <Chip
                label={s.note ?? 'Not assessed yet'}
                tone={s.note?.startsWith('Waiting') ? 'secondary' : 'neutral'}
              />
            )}
          </View>
          {s.score != null ? (
            <ProgressBar
              value={s.score / 100}
              tone="success"
              accessibilityLabel={`${s.name} ${s.score} of 100`}
            />
          ) : null}
        </View>
      ))}
    </Card>
  );
}

const useStyles = makeStyles(t => ({
  card: { paddingVertical: t.space.xs },
  row: { paddingVertical: 14, gap: t.space.sm },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  head: { flexDirection: 'row', alignItems: 'center', gap: t.space.sm },
  flex: { flex: 1 },
}));
