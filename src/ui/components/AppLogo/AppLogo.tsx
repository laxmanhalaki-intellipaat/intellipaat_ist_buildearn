import React from 'react';
import { Image, type ImageStyle, type StyleProp } from 'react-native';
import { useTheme } from '@theme';

const LOGO_DARK = require('@assets/images/app_logo_dark.png');
const LOGO_LIGHT = require('@assets/images/app_logo_light.png');

type Props = {
  /** Size the logo box; the artwork is 99 × 26 and scales to fit. */
  style?: StyleProp<ImageStyle>;
  accessibilityLabel?: string;
  testID?: string;
};

/** Intellipaat School of Technology logo: dark text in light mode, light text in dark mode. */
export function AppLogo({
  style,
  accessibilityLabel = 'Intellipaat School of Technology',
  testID,
}: Props) {
  const { isDark } = useTheme();
  return (
    <Image
      source={isDark ? LOGO_DARK : LOGO_LIGHT}
      style={style}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    />
  );
}
