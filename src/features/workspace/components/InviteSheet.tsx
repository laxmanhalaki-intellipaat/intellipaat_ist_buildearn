import React, { type RefObject } from 'react';
import { Copy } from 'lucide-react-native';
import { View } from 'react-native';
import { copyText } from '@services/clipboard';
import { makeStyles } from '@theme';
import { Button, Sheet, Text, toast, type SheetRef } from '@ui';

type Props = { sheetRef: RefObject<SheetRef | null>; code: string };

/** Team invite code + Copy (prototype `invite`). */
export function InviteSheet({ sheetRef, code }: Props) {
  const styles = useStyles();
  const copy = () => {
    sheetRef.current?.dismiss();
    if (copyText(code)) toast.success('Invite code copied', { icon: Copy });
    else toast.error("Couldn't copy. Write the code down instead.");
  };
  return (
    <Sheet ref={sheetRef} testID="invite.sheet">
      <View style={styles.col}>
        <Text variant="headline">Invite a teammate</Text>
        <View style={styles.codeBox}>
          <Text variant="caption" color="textSecondary">
            Team invite code
          </Text>
          <Text
            variant="stat"
            style={styles.code}
            selectable
            testID="invite.code"
          >
            {code}
          </Text>
        </View>
        <Text variant="caption" color="textSecondary">
          Your friend enters this code when they apply with "Join with an invite
          code".
        </Text>
        <Button
          label="Copy code"
          icon={Copy}
          onPress={copy}
          style={styles.full}
          testID="invite.copy"
        />
      </View>
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.md },
  codeBox: {
    alignItems: 'center',
    padding: t.space.lg,
    borderRadius: t.radii.lg,
    backgroundColor: t.colors.surfaceMuted,
  },
  code: { letterSpacing: 2 },
  full: { alignSelf: 'stretch', height: 48, borderRadius: t.radii.md },
}));
