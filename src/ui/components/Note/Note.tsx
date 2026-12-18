import React, { type ReactNode } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';
import { makeStyles } from '@theme';
import { Text } from '../../primitives/Text';

type Props = {
  children: ReactNode;
  /** left border colour: purple (mentor notes) or amber (warnings) */
  tone?: 'secondary' | 'warning';
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

/** Quote-style note with a coloured left border (prototype `.note`). */
export function Note({ children, tone = 'secondary', style, testID }: Props) {
  const styles = useStyles();
  return (
    <View
      style={[styles.note, tone === 'warning' && styles.warning, style]}
      testID={testID}
    >
      {typeof children === 'string' ? (
        <Text variant="body" color="textBody" style={styles.text}>
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
}

const useStyles = makeStyles(t => ({
  note: {
    borderLeftWidth: 3,
    borderLeftColor: t.colors.secondary,
    paddingLeft: t.space.md,
    paddingVertical: 2,
  },
  warning: { borderLeftColor: t.colors.warning },
  text: { lineHeight: 20 },
}));
