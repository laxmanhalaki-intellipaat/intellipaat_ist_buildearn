import React from 'react';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import { makeStyles, useTheme } from '@theme';
import { Chip, IconTile, Text, Touchable, type IconTileTone } from '@ui';

type Props = {
  icon: LucideIcon;
  tone?: IconTileTone;
  title: string;
  /** small orange pill on the right ("3 sent", "1 invite") */
  badge?: string;
  /** right-hand value instead of the chevron ("System") */
  value?: string;
  onPress: () => void;
  divider?: boolean;
  danger?: boolean;
  testID?: string;
};

/** Me menu row (prototype `.menu .lrow`). */
export function MenuRow({
  icon,
  tone = 'neutral',
  title,
  badge,
  value,
  onPress,
  divider,
  danger,
  testID,
}: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Touchable
      onPress={onPress}
      style={[styles.row, divider && styles.divider]}
      accessibilityLabel={badge ? `${title}, ${badge}` : title}
      testID={testID}
    >
      <IconTile icon={icon} tone={danger ? 'danger' : tone} size={36} />
      <Text
        variant="bodyStrong"
        color={danger ? 'dangerText' : 'textPrimary'}
        style={styles.flex}
      >
        {title}
      </Text>
      {badge ? <Chip label={badge} tone="primary" /> : null}
      {value ? (
        <Text variant="body" color="textSecondary">
          {value}
        </Text>
      ) : null}
      <ChevronRight size={16} color={colors.textMuted} />
    </Touchable>
  );
}

const useStyles = makeStyles(t => ({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 14,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  flex: { flex: 1 },
}));
