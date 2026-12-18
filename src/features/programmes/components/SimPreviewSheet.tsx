import React, { useState, type RefObject } from 'react';
import { Check } from 'lucide-react-native';
import { View } from 'react-native';
import {
  apiErrorMessage,
  useStartSimulationMutation,
  type Simulation,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import { Button, Chip, IconTile, Sheet, Text, toast, type SheetRef } from '@ui';

type Props = {
  sheetRef: RefObject<SheetRef | null>;
  simulation: Simulation | null;
  onOpen: (id: string) => void;
};

/** Preview a simulation, Start it, then "You are in!" (prototype simprev / startsim). */
export function SimPreviewSheet({ sheetRef, simulation: x, onOpen }: Props) {
  const styles = useStyles();
  const [started, setStarted] = useState(false);
  const [start, { isLoading }] = useStartSimulationMutation();

  const onStart = async () => {
    if (!x) return;
    try {
      await start(x.id).unwrap();
      setStarted(true);
    } catch (e) {
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Sheet
      ref={sheetRef}
      onDismiss={() => setStarted(false)}
      testID="simPreview.sheet"
    >
      {!x ? null : started ? (
        <View style={styles.done} testID="simPreview.started">
          <IconTile icon={Check} tone="success" size={64} round />
          <Text variant="headline" align="center">
            You are in!
          </Text>
          <Text variant="body" color="textSecondary" align="center">
            Your first task is ready now. A mentor is assigned within 1 working
            day.
          </Text>
          <Button
            label="Open simulation"
            onPress={() => {
              sheetRef.current?.dismiss();
              onOpen(x.id);
            }}
            style={styles.full}
            testID="simPreview.open"
          />
          <Button
            label="Back to RUN"
            variant="outline"
            onPress={() => sheetRef.current?.dismiss()}
            style={styles.full}
          />
        </View>
      ) : (
        <View style={styles.col}>
          <Chip label={x.domain} tone="run" />
          <Text variant="headline">{x.title}</Text>
          <Text variant="body" color="textSecondary">
            {x.summary}
          </Text>
          <View style={styles.facts}>
            {[
              ['Time needed', `${x.duration}, about 4 hours a week`],
              ['Level', x.level],
              ['Works as', 'Individual'],
              ['Mentor', 'Assigned when you start'],
            ].map(([k, v]) => (
              <View key={k} style={styles.fact}>
                <Text variant="body" color="textSecondary" style={styles.key}>
                  {k}
                </Text>
                <Text variant="bodyStrong" style={styles.flex}>
                  {v}
                </Text>
              </View>
            ))}
          </View>
          <Button
            label="Start simulation"
            onPress={onStart}
            loading={isLoading}
            style={styles.full}
            testID="simPreview.start"
          />
        </View>
      )}
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.sm },
  facts: {
    marginTop: t.space.sm,
    padding: t.space.lg,
    borderRadius: t.radii.lg,
    backgroundColor: t.colors.surfaceMuted,
    gap: t.space.xs,
  },
  fact: { flexDirection: 'row', paddingVertical: 4 },
  key: { width: 110 },
  flex: { flex: 1 },
  full: {
    alignSelf: 'stretch',
    height: 48,
    borderRadius: t.radii.md,
    marginTop: t.space.sm,
  },
  done: { alignItems: 'center', gap: t.space.sm, paddingVertical: t.space.md },
}));
