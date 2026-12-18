import React from 'react';
import { View } from 'react-native';
import { makeStyles } from '@theme';
import { Text } from '../../primitives/Text';

type Props = {
  /** "Dec" */
  month: string;
  /** "14" */
  day: string;
  /** orange tint (the next weekly review) */
  highlight?: boolean;
  testID?: string;
};

/** Small month / day tile (prototype `.date`, 46 wide). */
export function DateTile({ month, day, highlight, testID }: Props) {
  const styles = useStyles();
  return (
    <View
      style={[styles.tile, highlight && styles.highlight]}
      accessibilityLabel={`${day} ${month}`}
      testID={testID}
    >
      <Text variant="dateLabel" color="textSecondary">
        {month}
      </Text>
      <Text variant="dateNumber">{day}</Text>
    </View>
  );
}

const useStyles = makeStyles(t => ({
  tile: {
    width: 46,
    paddingVertical: 7,
    borderRadius: t.radii.md,
    backgroundColor: t.colors.surfaceMuted,
    alignItems: 'center',
  },
  highlight: { backgroundColor: t.colors.primarySoft },
}));
