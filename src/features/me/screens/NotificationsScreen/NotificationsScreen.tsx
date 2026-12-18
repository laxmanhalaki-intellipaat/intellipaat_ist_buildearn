import React, { useEffect } from 'react';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  CalendarDays,
  CircleCheck,
  Gift,
  MessageSquare,
  Send,
  Users,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';
import { useAppLink } from '@hooks/useAppLink';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetNotificationsQuery,
  useMarkNotificationsReadMutation,
  type AppNotification,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Card,
  EmptyState,
  HeaderBar,
  IconTile,
  LoadState,
  Screen,
  Text,
  Touchable,
} from '@ui';

const ICON: Record<AppNotification['icon'], LucideIcon> = {
  msg: MessageSquare,
  users: Users,
  cal: CalendarDays,
  gift: Gift,
  check: CircleCheck,
  send: Send,
};

/** Bell (top right): updates, each opening where it happened (prototype `notifs`). */
export function NotificationsScreen() {
  const styles = useStyles();
  const navigation = useNavigation();
  const open = useAppLink();
  const q = useGetNotificationsQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [markRead] = useMarkNotificationsReadMutation();
  const hasUnread = q.data?.some(n => !n.read) ?? false;

  // Opening the list counts as reading it (clears the bell dot).
  useEffect(() => {
    if (hasUnread) markRead().catch(() => undefined);
  }, [hasUnread, markRead]);

  return (
    <Screen
      header={<HeaderBar title="Notifications" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="notifications.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[360]}
      >
        {q.data?.length ? (
          <Card style={styles.card}>
            {q.data.map((n, i) => (
              <Touchable
                key={n.id}
                onPress={() => open(n.link)}
                style={[
                  styles.row,
                  i < q.data!.length - 1 && styles.divider,
                  !n.read && styles.unread,
                ]}
                accessibilityLabel={`${n.text}, ${n.time}`}
                testID={`notif.${n.id}`}
              >
                <IconTile icon={ICON[n.icon]} tone={n.tone} size={36} />
                <View style={styles.flex}>
                  <Text variant={n.read ? 'body' : 'bodyStrong'}>{n.text}</Text>
                  <Text
                    variant="caption"
                    color="textSecondary"
                    style={styles.time}
                  >
                    {n.time}
                  </Text>
                </View>
              </Touchable>
            ))}
          </Card>
        ) : (
          <EmptyState icon={Bell} title="You are all caught up" />
        )}
      </LoadState>
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  card: { padding: 0, overflow: 'hidden' },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: t.space.md,
    paddingVertical: 14,
    paddingHorizontal: t.space.lg,
  },
  divider: { borderBottomWidth: 1, borderBottomColor: t.colors.divider },
  unread: { backgroundColor: t.colors.primarySoft },
  flex: { flex: 1 },
  time: { marginTop: 2 },
}));
