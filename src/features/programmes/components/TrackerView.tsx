import React, { useRef, useState } from 'react';
import { CalendarDays, Plus, ShieldCheck } from 'lucide-react-native';
import { View } from 'react-native';
import {
  LEAD_STAGES,
  apiErrorMessage,
  useAddLeadMutation,
  useAdvanceLeadMutation,
  useGetLeadsQuery,
  useLoseLeadMutation,
  type Lead,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import {
  Button,
  Card,
  Chip,
  EmptyState,
  FilterChips,
  LoadState,
  Note,
  Sheet,
  Text,
  TextField,
  Touchable,
  toast,
  type SheetRef,
} from '@ui';

type StageKey = 'all' | `${number}`;

/** Sales Tracker: organisations the team contacts, first message → final result (prototype trackerBody). */
export function TrackerView() {
  const styles = useStyles();
  const { colors } = useTheme();
  const { data, isLoading, error, refetch, isFetching } = useGetLeadsQuery();
  const [stage, setStage] = useState<StageKey>('all');
  const [openLead, setOpenLead] = useState<Lead | null>(null);
  const leadSheet = useRef<SheetRef>(null);
  const addSheet = useRef<SheetRef>(null);
  const leads = data ?? [];
  const shown = leads.filter(l => stage === 'all' || l.stage === Number(stage));

  return (
    <LoadState
      loading={isLoading}
      error={error ? apiErrorMessage(error) : null}
      onRetry={refetch}
      retrying={isFetching}
      testID="tracker"
    >
      <View style={styles.banner}>
        <Text variant="body" color="textBody" style={styles.flex}>
          <Text variant="bodyStrong">For practice and learning.</Text> Only
          contact organisations approved by your programme team.
        </Text>
        <Button
          label="Add lead"
          icon={Plus}
          size="sm"
          onPress={() => addSheet.current?.present()}
          testID="tracker.add"
        />
      </View>
      <FilterChips
        tone="primary"
        size="md"
        chips={[
          { key: 'all' as StageKey, label: `All ${leads.length}` },
          ...LEAD_STAGES.map((s, k) => ({
            key: `${k}` as StageKey,
            label: `${s} ${leads.filter(l => l.stage === k).length}`,
          })),
        ]}
        active={stage}
        onChange={setStage}
        style={styles.chips}
        contentInset={16}
        testID="tracker.stages"
      />
      {shown.length ? (
        shown.map(l => (
          <Touchable
            key={l.id}
            onPress={() => {
              setOpenLead(l);
              leadSheet.current?.present();
            }}
            testID={`lead.${l.id}`}
          >
            <Card style={styles.lead}>
              <View style={styles.row}>
                <View style={styles.flex}>
                  <Text variant="cardTitle">{l.organisation}</Text>
                  <Text variant="caption" color="textSecondary">
                    {l.contact}
                  </Text>
                </View>
                <Chip
                  label={l.result ?? LEAD_STAGES[l.stage]}
                  tone={
                    l.result === 'Won'
                      ? 'success'
                      : l.result === 'Lost'
                      ? 'danger'
                      : 'neutral'
                  }
                />
              </View>
              <View style={styles.next}>
                {l.verified ? (
                  <ShieldCheck size={13} color={colors.success} />
                ) : (
                  <CalendarDays size={13} color={colors.textSecondary} />
                )}
                <Text
                  variant="caption"
                  color={l.verified ? 'successText' : 'textSecondary'}
                >
                  {l.nextStep || 'No next step yet'}
                </Text>
              </View>
            </Card>
          </Touchable>
        ))
      ) : (
        <EmptyState
          title="Nobody here yet"
          message="Leads at this stage show up here."
        />
      )}
      <LeadSheet sheetRef={leadSheet} lead={openLead} />
      <AddLeadSheet sheetRef={addSheet} onAdded={() => setStage('all')} />
    </LoadState>
  );
}

function LeadSheet({
  sheetRef,
  lead,
}: {
  sheetRef: React.RefObject<SheetRef | null>;
  lead: Lead | null;
}) {
  const styles = useStyles();
  const [advance, adv] = useAdvanceLeadMutation();
  const [lose, lost] = useLoseLeadMutation();
  if (!lead) return <Sheet ref={sheetRef}>{null}</Sheet>;
  const closed = lead.stage >= LEAD_STAGES.length - 1;
  const next = LEAD_STAGES[lead.stage + 1];

  const run = async (kind: 'advance' | 'lose') => {
    try {
      const l = await (kind === 'advance'
        ? advance(lead.id)
        : lose(lead.id)
      ).unwrap();
      sheetRef.current?.dismiss();
      toast.success(
        l.result === 'Won'
          ? 'Marked as won. Your mentor will verify it.'
          : l.result === 'Lost'
          ? 'Marked as lost'
          : `Moved to ${LEAD_STAGES[l.stage]}`,
      );
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Sheet ref={sheetRef} testID="lead.sheet">
      <View style={styles.sheetCol}>
        <Text variant="headline">{lead.organisation}</Text>
        <Text variant="body" color="textSecondary">
          {lead.contact} · {lead.result ?? LEAD_STAGES[lead.stage]}
        </Text>
        {closed ? (
          <Note>
            {lead.result === 'Won'
              ? lead.verified
                ? 'Verified by Vikram Desai.'
                : 'Waiting for your mentor to verify this win.'
              : 'Reason recorded.'}
          </Note>
        ) : (
          <>
            <Button
              label={`Move to ${next}`}
              onPress={() => run('advance')}
              loading={adv.isLoading}
              style={styles.full}
              testID="lead.advance"
            />
            <Button
              label="Mark as lost"
              variant="outline"
              onPress={() => run('lose')}
              loading={lost.isLoading}
              style={styles.full}
              testID="lead.lost"
            />
          </>
        )}
      </View>
    </Sheet>
  );
}

function AddLeadSheet({
  sheetRef,
  onAdded,
}: {
  sheetRef: React.RefObject<SheetRef | null>;
  onAdded: () => void;
}) {
  const styles = useStyles();
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [add, { isLoading }] = useAddLeadMutation();

  const save = async () => {
    if (!name.trim()) return setError('Add the organisation name.');
    try {
      await add({
        organisation: name.trim(),
        contact: contact.trim() || undefined,
      }).unwrap();
      sheetRef.current?.dismiss();
      onAdded();
      toast.success('Lead added');
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  };

  return (
    <Sheet
      ref={sheetRef}
      onDismiss={() => {
        setName('');
        setContact('');
        setError(null);
      }}
      testID="addLead.sheet"
    >
      <View style={styles.sheetCol}>
        <Text variant="headline">Add a lead</Text>
        <Text variant="body" color="textSecondary">
          Only from your approved partner list.
        </Text>
        <TextField
          inSheet
          label="Organisation name"
          placeholder="e.g. Sunrise Coaching Centre"
          value={name}
          onChangeText={t => {
            setName(t);
            setError(null);
          }}
          error={error ?? undefined}
          testID="addLead.name"
        />
        <TextField
          inSheet
          label="Contact person"
          optional
          placeholder="e.g. Ms. Kavya Rao"
          value={contact}
          onChangeText={setContact}
          testID="addLead.contact"
        />
        <Button
          label="Add lead"
          onPress={save}
          loading={isLoading}
          style={styles.full}
          testID="addLead.save"
        />
      </View>
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  flex: { flex: 1 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderLeftWidth: 3,
    borderLeftColor: t.colors.secondary,
    paddingLeft: t.space.md,
  },
  chips: { marginHorizontal: -t.layout.screenPaddingX, flexGrow: 0 },
  lead: { gap: t.space.sm },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: t.space.sm },
  next: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  sheetCol: { gap: t.space.md },
  full: { alignSelf: 'stretch', height: 48, borderRadius: t.radii.md },
}));
