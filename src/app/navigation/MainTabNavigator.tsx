import React from 'react';
import {
  createBottomTabNavigator,
  type BottomTabHeaderProps,
  type BottomTabNavigationOptions,
} from '@react-navigation/bottom-tabs';
import {
  Blocks,
  BriefcaseBusiness,
  House,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HomeScreen } from '@features/home';
import { BuildScreen, RunScreen } from '@features/programmes';
import { makeStyles, sizes, useTheme } from '@theme';
import { Text } from '@ui';
import { AppHeader } from './AppHeader';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

type IconProps = { icon: LucideIcon; focused: boolean; color: string };

/** Icon with the orange pill behind it when active. */
function TabIcon({ icon: Icon, focused, color }: IconProps) {
  const styles = useStyles();
  return (
    <View style={[styles.pill, focused && styles.pillActive]}>
      <Icon color={color} size={22} strokeWidth={focused ? 2.1 : 1.8} />
    </View>
  );
}

const tab = (title: string, icon: LucideIcon): BottomTabNavigationOptions => ({
  title,
  tabBarButtonTestID: `tab.${title.toLowerCase()}`,
  tabBarIcon: ({ focused, color }) => (
    <TabIcon icon={icon} focused={focused} color={color} />
  ),
  tabBarLabel: ({ focused, color }) => (
    <Text variant={focused ? 'tabLabelActive' : 'tabLabel'} style={{ color }}>
      {title}
    </Text>
  ),
  tabBarAccessibilityLabel: title,
});

const renderHeader = ({ route }: BottomTabHeaderProps) => (
  <AppHeader routeName={route.name as keyof MainTabParamList} />
);

/** Prototype tab bar: Home · BUILD · RUN. Me, reviews and the bell sit in the header. */
export function MainTabNavigator() {
  const { colors, layout } = useTheme();
  const styles = useStyles();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        header: renderHeader,
        tabBarActiveTintColor: colors.tabActive,
        tabBarInactiveTintColor: colors.tabInactive,
        tabBarStyle: [
          styles.bar,
          { height: layout.tabBarHeight + insets.bottom },
        ],
        tabBarItemStyle: styles.item,
        tabBarIconStyle: styles.iconSlot,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeScreen}
        options={tab('Home', House)}
      />
      <Tab.Screen
        name="BuildTab"
        component={BuildScreen}
        options={tab('BUILD', Blocks)}
      />
      <Tab.Screen
        name="RunTab"
        component={RunScreen}
        options={tab('RUN', BriefcaseBusiness)}
      />
    </Tab.Navigator>
  );
}

const useStyles = makeStyles(t => ({
  bar: {
    backgroundColor: t.colors.surface,
    borderTopColor: t.colors.border,
    borderTopWidth: t.layout.hairline,
    paddingTop: t.space.sm,
  },
  item: { gap: t.space.xs },
  iconSlot: { width: sizes.tabPillWidth, height: sizes.tabPillHeight },
  pill: {
    width: sizes.tabPillWidth,
    height: sizes.tabPillHeight,
    borderRadius: sizes.tabPillHeight / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pillActive: { backgroundColor: t.colors.tabActiveBg },
}));
