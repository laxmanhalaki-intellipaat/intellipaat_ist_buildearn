import React from 'react';
import { useNavigation } from '@react-navigation/native';
import { Bell, MessageSquare, type LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGetMeQuery } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { AppLogo, InitialsAvatar, Text, Touchable } from '@ui';
import type { MainTabParamList } from './types';

const TITLE: Record<keyof MainTabParamList, string | null> = {
  HomeTab: null,
  BuildTab: 'BUILD',
  RunTab: 'RUN',
};

function HeaderIcon({
  icon: Icon,
  label,
  dot,
  onPress,
  testID,
}: {
  icon: LucideIcon;
  label: string;
  dot: boolean;
  onPress: () => void;
  testID: string;
}) {
  const styles = useStyles();
  const { colors } = useTheme();
  return (
    <Touchable
      onPress={onPress}
      style={styles.icon}
      accessibilityLabel={dot ? `${label}, new` : label}
      hitSlop={6}
      testID={testID}
    >
      <Icon size={22} color={colors.textPrimary} strokeWidth={1.8} />
      {dot ? <View style={styles.dot} /> : null}
    </Touchable>
  );
}

/** Tab header: IST logo (Home) or the track name · reviews · bell · avatar (→ Me). */
export function AppHeader({
  routeName,
}: {
  routeName: keyof MainTabParamList;
}) {
  const styles = useStyles();
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const { data: me } = useGetMeQuery();
  const title = TITLE[routeName];

  return (
    <View
      style={[styles.bar, { paddingTop: insets.top + 8 }]}
      testID="appHeader"
    >
      {title ? (
        <Text variant="headline" style={styles.flex} accessibilityRole="header">
          {title}
        </Text>
      ) : (
        <View style={styles.flex}>
          <AppLogo style={styles.logo} accessibilityLabel="IST" />
        </View>
      )}
      <HeaderIcon
        icon={MessageSquare}
        label="Weekly reviews"
        dot={!!me?.unreadReviews}
        onPress={() => navigation.navigate('Reviews')}
        testID="header.reviews"
      />
      <HeaderIcon
        icon={Bell}
        label="Notifications"
        dot={!!me?.unreadNotifications}
        onPress={() => navigation.navigate('Notifications')}
        testID="header.notifications"
      />
      <Touchable
        onPress={() => navigation.navigate('Me')}
        accessibilityLabel="Me"
        hitSlop={6}
        testID="header.me"
      >
        <InitialsAvatar initials={me?.initials ?? ''} size={34} filled />
      </Touchable>
    </View>
  );
}

const useStyles = makeStyles(t => ({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.sm,
    paddingHorizontal: t.space.lg,
    paddingBottom: 10,
    backgroundColor: t.colors.surface,
    borderBottomWidth: t.layout.hairline,
    borderBottomColor: t.colors.border,
  },
  flex: { flex: 1 },
  logo: { width: 100, height: 26 },
  icon: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    position: 'absolute',
    top: 7,
    right: 8,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: t.colors.primary,
    borderWidth: 1.5,
    borderColor: t.colors.surface,
  },
}));
