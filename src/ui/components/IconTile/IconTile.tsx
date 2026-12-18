import React from 'react';
import type { LucideIcon } from 'lucide-react-native';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles, useTheme, type ColorToken } from '@theme';

export type IconTileTone =
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'neutral'
  | 'build'
  | 'run';

const TONES: Record<IconTileTone, { bg: ColorToken; fg: ColorToken }> = {
  primary: { bg: 'primarySoft', fg: 'primary' },
  secondary: { bg: 'secondarySoft', fg: 'secondary' },
  success: { bg: 'successSoft', fg: 'success' },
  warning: { bg: 'warningSoft', fg: 'warningText' },
  danger: { bg: 'dangerSoft', fg: 'danger' },
  neutral: { bg: 'surfaceMuted', fg: 'textSecondary' },
  build: { bg: 'buildSoft', fg: 'build' },
  run: { bg: 'runSoft', fg: 'run' },
};

type Props = {
  icon: LucideIcon;
  tone?: IconTileTone;
  /** tile size; the icon is ~half of it */
  size?: number;
  /** circle instead of a rounded square */
  round?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Tinted rounded tile with an icon (prototype `.ico`, 40 × 40, r12). */
export function IconTile({
  icon: Icon,
  tone = 'neutral',
  size = 40,
  round,
  style,
  testID,
}: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const { bg, fg } = TONES[tone];
  return (
    <View
      style={[
        styles.tile,
        {
          width: size,
          height: size,
          borderRadius: round ? size / 2 : Math.round(size * 0.3),
          backgroundColor: colors[bg],
        },
        style,
      ]}
      testID={testID}
    >
      <Icon size={Math.round(size * 0.48)} color={colors[fg]} strokeWidth={2} />
    </View>
  );
}

const useStyles = makeStyles(() => ({
  tile: { alignItems: 'center', justifyContent: 'center' },
}));
