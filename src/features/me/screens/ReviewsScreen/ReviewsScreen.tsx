import React, { useRef, useState } from 'react';
import { useNavigation } from '@react-navigation/native';
import { Check, TriangleAlert, Video } from 'lucide-react-native';
import { View } from 'react-native';
import { usePullToRefresh } from '@hooks/usePullToRefresh';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useAcknowledgeReviewMutation,
  useGetReviewsQuery,
  useShareBlockerMutation,
  useToggleActionItemMutation,
} from '@services/api/earn';
import { openExternal } from '@services/links/openLink';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  Chip,
  DateTile,
  HeaderBar,
  LoadState,
  Note,
  Screen,
  SectionHeader,
  Sheet,
  Text,
  TextField,
  toast,
  Touchable,
  type SheetRef,
} from '@ui';

/** Weekly reviews with the mentor (prototype `reviews`). */
export function ReviewsScreen() {
  const styles = useStyles();
  const { colors } = useTheme();
  const navigation = useNavigation();
  const q = useGetReviewsQuery();
  useRefetchOnFocus(q.refetch);
  const pull = usePullToRefresh(q.refetch);
  const [toggle] = useToggleActionItemMutation();
  const [ack, ackState] = useAcknowledgeReviewMutation();
  const blockerRef = useRef<SheetRef>(null);
  const r = q.data;

  const acknowledge = async () => {
    try {
      await ack().unwrap();
      toast.success(
        `Thanks. ${
          r?.mentorName.split(' ')[0] ?? 'Your mentor'
        } can see you have read it.`,
      );
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Screen
      header={<HeaderBar title="Weekly reviews" onBack={navigation.goBack} />}
      refreshing={pull.refreshing}
      onRefresh={pull.onRefresh}
      testID="reviews.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[160, 320]}
      >
        {r ? (
          <>
            <Card style={styles.next}>
              <View style={styles.row}>
                <DateTile month={r.next.month} day={r.next.day} highlight />
                <View style={styles.flex}>
                  <Text variant="cardTitle">{r.next.title}</Text>
                  <Text variant="caption" color="textSecondary">
                    {r.next.when}
                  </Text>
                </View>
                <Chip label={r.next.inLabel} tone="primary" />
              </View>
              <Button
                label="Join meeting"
                icon={Video}
                onPress={() => openExternal(r.next.meetingUrl)}
                style={styles.mtMd}
                testID="reviews.join"
              />
              <Button
                label="Share a blocker early"
                icon={TriangleAlert}
                variant="outline"
                onPress={() => blockerRef.current?.present()}
                style={styles.mtSm}
                testID="reviews.blocker"
              />
            </Card>

            <SectionHeader
              title={`Last review · ${r.last.dateLabel}`}
              right={
                <Chip
                  label={r.last.acknowledged ? 'Read' : 'New'}
                  tone={r.last.acknowledged ? 'success' : 'secondary'}
                />
              }
            />
            <Card>
              <Note>{r.last.notes}</Note>
              <Text variant="bodyStrong" style={styles.items}>
                Action items
              </Text>
              {r.last.actionItems.map(a => (
                <Touchable
                  key={a.id}
                  onPress={() => toggle(a.id)}
                  style={styles.item}
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: a.done }}
                  accessibilityLabel={a.text}
                  testID={`reviews.item.${a.id}`}
                >
                  <View style={[styles.box, a.done && styles.boxOn]}>
                    {a.done ? (
                      <Check size={13} color={colors.onPrimary} />
                    ) : null}
                  </View>
                  <Text
                    variant="body"
                    color={a.done ? 'textMuted' : 'textPrimary'}
                    style={[styles.flex, a.done && styles.struck]}
                  >
                    {a.text}
                  </Text>
                </Touchable>
              ))}
              {r.last.acknowledged ? null : (
                <Button
                  label="I have read this feedback"
                  variant="secondary"
                  onPress={acknowledge}
                  loading={ackState.isLoading}
                  style={styles.mtMd}
                  testID="reviews.ack"
                />
              )}
            </Card>
            <Text variant="caption" color="textSecondary">
              Mentor: {r.mentorName}
            </Text>
          </>
        ) : null}
      </LoadState>
      <BlockerSheet
        sheetRef={blockerRef}
        mentor={r?.mentorName ?? 'your mentor'}
      />
    </Screen>
  );
}

function BlockerSheet({
  sheetRef,
  mentor,
}: {
  sheetRef: React.RefObject<SheetRef | null>;
  mentor: string;
}) {
  const styles = useStyles();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [share, { isLoading }] = useShareBlockerMutation();

  const send = async () => {
    if (text.trim().length < 10)
      return setError('Tell your mentor a little more (10+ characters).');
    try {
      await share(text.trim()).unwrap();
      sheetRef.current?.dismiss();
      toast.success(`Shared with ${mentor.split(' ')[0]}`);
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  };

  return (
    <Sheet
      ref={sheetRef}
      onDismiss={() => {
        setText('');
        setError(null);
      }}
      testID="blocker.sheet"
    >
      <View style={styles.sheet}>
        <Text variant="headline">Share a blocker</Text>
        <Text variant="body" color="textSecondary">
          {mentor} sees this before the review, so you can sort it out together.
        </Text>
        <TextField
          inSheet
          multiline
          label="What is blocking you?"
          placeholder="e.g. Waiting for SSO access to test the login"
          value={text}
          onChangeText={t => {
            setText(t);
            setError(null);
          }}
          error={error ?? undefined}
          testID="blocker.text"
        />
        <Button
          label="Share with mentor"
          onPress={send}
          loading={isLoading}
          testID="blocker.send"
        />
      </View>
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  flex: { flex: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  next: { borderWidth: 1, borderColor: t.colors.primaryBorder },
  mtMd: { marginTop: t.space.md },
  mtSm: { marginTop: t.space.sm },
  items: { marginTop: t.space.lg, marginBottom: 4 },
  item: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 10,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: t.colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: t.colors.success, borderColor: t.colors.success },
  struck: { textDecorationLine: 'line-through' },
  sheet: { gap: t.space.md },
}));
