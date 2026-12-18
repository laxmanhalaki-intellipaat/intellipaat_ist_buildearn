import React, { useRef, useState } from 'react';
import {
  useNavigation,
  useRoute,
  type RouteProp,
} from '@react-navigation/native';
import { Bookmark, Check, Send } from 'lucide-react-native';
import { View } from 'react-native';
import { useRefetchOnFocus } from '@hooks/useRefetchOnFocus';
import {
  apiErrorMessage,
  useGetOpportunityQuery,
  useWithdrawMutation,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Avatar,
  Button,
  Card,
  Chip,
  ConfirmDialog,
  Gradient,
  HeaderBar,
  IconButton,
  LoadState,
  Screen,
  SectionHeader,
  StepDot,
  Text,
  toast,
  type SheetRef,
} from '@ui';
import { ApplySheet } from '../../components/ApplySheet';
import { StatusPill } from '../../components/Pills';
import { useOpportunityActions } from '../../hooks/useOpportunityActions';
import { COVERS } from '../../utils/display';

type OppRoute = RouteProp<{ Opportunity: { id: string } }, 'Opportunity'>;

const initialsOf = (name: string) =>
  name
    .split(' ')
    .map(x => x[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** A BUILD project or RUN programme: details, Save, Apply / Withdraw (prototype `opp`). */
export function OpportunityScreen() {
  const styles = useStyles();
  const { colors, gradients } = useTheme();
  const navigation = useNavigation();
  const { id } = useRoute<OppRoute>().params;
  const q = useGetOpportunityQuery(id);
  const { toggleSave } = useOpportunityActions();
  const [withdraw, w] = useWithdrawMutation();
  const [confirm, setConfirm] = useState(false);
  const applySheet = useRef<SheetRef>(null);
  useRefetchOnFocus(q.refetch);
  const o = q.data;
  const build = o?.track === 'BUILD';

  const doWithdraw = async () => {
    try {
      await withdraw(id).unwrap();
      setConfirm(false);
      toast.success('Application withdrawn');
    } catch (e) {
      setConfirm(false);
      toast.error(apiErrorMessage(e));
    }
  };

  const footer = !o ? undefined : o.application ? (
    <View style={styles.footerRow}>
      <StatusPill status={o.application} />
      <Text variant="caption" color="textSecondary" style={styles.flex}>
        {o.application === 'Accepted'
          ? 'You are in this programme'
          : 'We will notify you'}
      </Text>
      {o.application === 'Applied' || o.application === 'Shortlisted' ? (
        <Button
          label="Withdraw"
          variant="outline"
          size="sm"
          onPress={() => setConfirm(true)}
          testID="opp.withdraw"
        />
      ) : null}
    </View>
  ) : o.status === 'Full' ? (
    <Button label="This project is full" disabled style={styles.cta} />
  ) : (
    <Button
      label="Apply now"
      icon={Send}
      onPress={() => applySheet.current?.present()}
      style={styles.cta}
      testID="opp.apply"
    />
  );

  return (
    <Screen
      header={
        <HeaderBar
          title={o?.track ?? ''}
          onBack={navigation.goBack}
          right={
            o ? (
              <IconButton
                icon={Bookmark}
                accessibilityLabel={
                  o.saved ? 'Remove from saved' : 'Save for later'
                }
                onPress={() => toggleSave(o)}
                tone={o.saved ? 'primary' : 'default'}
                testID="opp.save"
              />
            ) : null
          }
        />
      }
      footer={footer}
      contentStyle={styles.content}
      testID="opportunity.screen"
    >
      <LoadState
        loading={q.isLoading}
        error={q.error ? apiErrorMessage(q.error) : null}
        onRetry={q.refetch}
        skeleton={[200, 140, 120]}
      >
        {o ? (
          <>
            <Gradient
              colors={gradients[COVERS[o.cover].gradient]}
              style={styles.hero}
            >
              <View style={styles.chips}>
                <Chip label={o.category} tone="onMedia" />
                <Chip label={o.programmeLabel} tone="onMedia" />
              </View>
              <Text variant="display" color="onMedia" style={styles.heroTitle}>
                {o.title}
              </Text>
              <Text variant="body" color="onMediaMuted">
                {o.summary}
              </Text>
              <View style={styles.facts}>
                {[
                  [o.duration, 'Duration'],
                  [o.participation, 'Take part'],
                  [o.applyBy, 'Apply by'],
                ].map(([v, k], i) => (
                  <View
                    key={k}
                    style={[styles.fact, i > 0 && styles.factDivider]}
                  >
                    <Text variant="bodyStrong" color="onMedia">
                      {v}
                    </Text>
                    <Text variant="caption" color="onMediaMuted">
                      {k}
                    </Text>
                  </View>
                ))}
              </View>
            </Gradient>

            <View style={styles.body}>
              <Card style={styles.gap}>
                <View>
                  <Text variant="cardTitle">Who can participate?</Text>
                  <Text variant="caption" color="textSecondary">
                    Checked against your IST profile
                  </Text>
                </View>
                {o.eligibility.map(e => (
                  <View key={e} style={styles.check}>
                    <Check size={16} color={colors.success} strokeWidth={2.6} />
                    <Text variant="body">{e}</Text>
                  </View>
                ))}
                <Text variant="caption" color="textSecondary">
                  {o.eligibilityNote}
                </Text>
              </Card>

              <SectionHeader
                title={build ? 'What you will build' : 'What you will do'}
              />
              <Card>
                {o.outcomes.map((t, k) => (
                  <View key={t} style={styles.step}>
                    <StepDot state="todo" number={k + 1} />
                    <Text variant="body" style={styles.flex}>
                      {t}
                    </Text>
                  </View>
                ))}
              </Card>

              <SectionHeader
                title={
                  o.mentorName === 'Jury panel' ? 'Who judges' : 'Your mentor'
                }
              />
              <Card style={styles.mentor}>
                <Avatar
                  initials={initialsOf(o.mentorName)}
                  size={40}
                  gradient={[colors.run, colors.run]}
                />
                <View>
                  <Text variant="cardTitle">{o.mentorName}</Text>
                  <Text variant="caption" color="textSecondary">
                    {o.mentorRole}
                  </Text>
                </View>
              </Card>
            </View>

            <ApplySheet
              sheetRef={applySheet}
              opportunity={o}
              onSeeApplications={() => navigation.navigate('Applications')}
            />
          </>
        ) : null}
      </LoadState>

      <ConfirmDialog
        visible={confirm}
        title="Withdraw your application?"
        message="You can apply again while applications are open."
        confirmLabel="Withdraw"
        tone="danger"
        loading={w.isLoading}
        onConfirm={doWithdraw}
        onCancel={() => setConfirm(false)}
        testID="opp.withdrawDialog"
      />
    </Screen>
  );
}

const useStyles = makeStyles(t => ({
  content: { paddingHorizontal: 0, paddingTop: 0 },
  hero: {
    paddingHorizontal: t.space.lg,
    paddingTop: 20,
    paddingBottom: 18,
    gap: 6,
  },
  chips: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  heroTitle: { marginTop: t.space.xs },
  facts: { flexDirection: 'row', marginTop: 14 },
  fact: { paddingRight: 14, flexShrink: 1 },
  factDivider: {
    paddingLeft: 14,
    borderLeftWidth: 1,
    borderLeftColor: t.colors.onMediaSoft,
  },
  body: { paddingHorizontal: t.layout.screenPaddingX, gap: t.layout.cardGap },
  gap: { gap: t.space.sm },
  check: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  step: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    paddingVertical: 8,
  },
  flex: { flex: 1 },
  mentor: { flexDirection: 'row', alignItems: 'center', gap: t.space.md },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: t.space.md,
    minHeight: 44,
  },
  cta: { height: 48, borderRadius: t.radii.md },
}));
