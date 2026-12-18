import React, { useState, type RefObject } from 'react';
import { Check, Send } from 'lucide-react-native';
import { View } from 'react-native';
import {
  apiErrorMessage,
  useApplyMutation,
  type ApplyMode,
  type ApplyResult,
  type OpportunityDetail,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Button,
  IconTile,
  Sheet,
  Text,
  TextField,
  Touchable,
  type SheetRef,
} from '@ui';

type Props = {
  sheetRef: RefObject<SheetRef | null>;
  opportunity: OpportunityDetail;
  /** "See my applications" after sending */
  onSeeApplications: () => void;
};

const MODES: Record<ApplyMode, [string, string]> = {
  solo: ['Apply on my own', 'You can team up later'],
  newTeam: ['Create a new team', 'You will invite friends'],
  joinTeam: ['Join with an invite code', 'A friend already made a team'],
  matchMe: ['Find me a team', 'We will match you'],
};

function modesFor(o: OpportunityDetail): ApplyMode[] {
  if (!o.teamAllowed) return [];
  const team: ApplyMode[] = ['newTeam', 'joinTeam', 'matchMe'];
  return o.participation.startsWith('Individual') ? ['solo', ...team] : team;
}

/** Apply: how to take part (team projects), why join, send → confirmation (prototype `apply`). */
export function ApplySheet({
  sheetRef,
  opportunity: o,
  onSeeApplications,
}: Props) {
  const styles = useStyles();
  const modes = modesFor(o);
  const [mode, setMode] = useState<ApplyMode>(modes[0] ?? 'solo');
  const [why, setWhy] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<{
    field: 'why' | 'code' | 'form';
    text: string;
  } | null>(null);
  const [done, setDone] = useState<ApplyResult | null>(null);
  const [apply, { isLoading }] = useApplyMutation();

  const reset = () => {
    setWhy('');
    setCode('');
    setError(null);
    setDone(null);
    setMode(modes[0] ?? 'solo');
  };

  const send = async () => {
    if (why.trim().length < 20) {
      return setError({
        field: 'why',
        text: 'Please write at least 20 characters.',
      });
    }
    if (mode === 'joinTeam' && !code.trim()) {
      return setError({
        field: 'code',
        text: 'Enter the invite code from your friend.',
      });
    }
    setError(null);
    try {
      const res = await apply({
        id: o.id,
        mode,
        motivation: why.trim(),
        inviteCode: mode === 'joinTeam' ? code.trim().toUpperCase() : undefined,
      }).unwrap();
      setDone(res);
    } catch (e) {
      const text = apiErrorMessage(e);
      setError({ field: /code/i.test(text) ? 'code' : 'form', text });
    }
  };

  return (
    <Sheet ref={sheetRef} onDismiss={reset} testID="apply.sheet">
      {done ? (
        <View style={styles.done} testID="apply.sent">
          <IconTile icon={Check} tone="success" size={64} round />
          <Text variant="headline" align="center">
            Application sent
          </Text>
          <Text variant="body" color="textSecondary" align="center">
            {done.message}
          </Text>
          <Button
            label="See my applications"
            onPress={() => {
              sheetRef.current?.dismiss();
              onSeeApplications();
            }}
            style={styles.full}
            testID="apply.seeApplications"
          />
        </View>
      ) : (
        <View style={styles.col}>
          <View>
            <Text variant="headline">Apply to {o.title}</Text>
            <Text variant="body" color="textSecondary" style={styles.sub}>
              {modes.length
                ? 'How do you want to take part?'
                : 'Takes about 1 minute.'}
            </Text>
          </View>
          {modes.map((m, k) => {
            const on = mode === m;
            return (
              <Touchable
                key={m}
                onPress={() => setMode(m)}
                style={[styles.mode, on && styles.modeOn]}
                accessibilityRole="radio"
                accessibilityState={{ selected: on }}
                testID={`apply.mode.${m}`}
              >
                <View style={[styles.num, on && styles.numOn]}>
                  <Text
                    variant="bodyStrong"
                    color={on ? 'onPrimary' : 'textSecondary'}
                  >
                    {k + 1}
                  </Text>
                </View>
                <View style={styles.flex}>
                  <Text variant="bodyStrong">{MODES[m][0]}</Text>
                  <Text variant="caption" color="textSecondary">
                    {MODES[m][1]}
                  </Text>
                </View>
              </Touchable>
            );
          })}
          {mode === 'joinTeam' ? (
            <TextField
              inSheet
              label="Team invite code"
              placeholder="BYTE-7K2Q"
              autoCapitalize="characters"
              value={code}
              onChangeText={setCode}
              error={error?.field === 'code' ? error.text : undefined}
              testID="apply.code"
            />
          ) : null}
          <TextField
            inSheet
            label="Why do you want to join?"
            placeholder="One or two sentences"
            multiline
            value={why}
            onChangeText={setWhy}
            error={error?.field === 'why' ? error.text : undefined}
            testID="apply.why"
          />
          {error?.field === 'form' ? (
            <Text variant="body" color="dangerText" testID="apply.error">
              {error.text}
            </Text>
          ) : null}
          <Button
            label="Send application"
            icon={Send}
            onPress={send}
            loading={isLoading}
            style={styles.full}
            testID="apply.send"
          />
          <Text variant="caption" color="textMuted" align="center">
            <Text variant="caption" color="textMuted">
              {o.mentorName === 'Jury panel'
                ? 'Judged by an industry jury.'
                : `Mentor: ${o.mentorName}.`}
            </Text>{' '}
            You can withdraw before the team decides.
          </Text>
        </View>
      )}
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.md },
  sub: { marginTop: t.space.xs },
  flex: { flex: 1 },
  full: { alignSelf: 'stretch', height: 48, borderRadius: t.radii.md },
  mode: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: t.colors.border,
    backgroundColor: t.colors.surface,
  },
  modeOn: {
    borderColor: t.colors.primary,
    backgroundColor: t.colors.primarySoft,
  },
  num: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: t.colors.surfaceMuted,
  },
  numOn: { backgroundColor: t.colors.primary },
  done: { alignItems: 'center', gap: t.space.md, paddingVertical: t.space.md },
}));
