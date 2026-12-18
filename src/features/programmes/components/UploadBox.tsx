import React, { useState } from 'react';
import { CircleCheck, Upload } from 'lucide-react-native';
import { ActivityIndicator, View } from 'react-native';
import { apiErrorMessage, useUploadMutation } from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Text, Touchable, toast } from '@ui';

type Props = {
  /** "Upload your report" */
  label: string;
  /** file the (simulated) picker returns */
  sampleName: string;
  value: string | null;
  onChange: (name: string) => void;
  testID?: string;
};

/**
 * Dashed upload button. The file picker is simulated for now (no native
 * document picker yet): it "uploads" `sampleName` through POST /uploads.
 */
export function UploadBox({
  label,
  sampleName,
  value,
  onChange,
  testID,
}: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [upload, { isLoading }] = useUploadMutation();
  const [failed, setFailed] = useState(false);

  const pick = async () => {
    setFailed(false);
    try {
      const file = await upload({ name: sampleName }).unwrap();
      onChange(file.name);
      toast.success('File uploaded');
    } catch (e) {
      setFailed(true);
      toast.error(apiErrorMessage(e));
    }
  };

  return (
    <Touchable
      onPress={pick}
      disabled={isLoading}
      style={[
        styles.box,
        value ? styles.boxDone : null,
        failed && styles.boxFailed,
      ]}
      accessibilityLabel={value ? `${value} uploaded. Tap to replace` : label}
      testID={testID}
    >
      {isLoading ? (
        <ActivityIndicator color={colors.textSecondary} />
      ) : value ? (
        <CircleCheck size={18} color={colors.success} />
      ) : (
        <Upload size={18} color={colors.textSecondary} />
      )}
      <View style={styles.flexShrink}>
        <Text
          variant="bodyStrong"
          color={value ? 'successText' : 'textSecondary'}
          numberOfLines={1}
        >
          {isLoading ? 'Uploading…' : value ? `${value} uploaded` : label}
        </Text>
      </View>
    </Touchable>
  );
}

const useStyles = makeStyles(t => ({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: t.space.sm,
    minHeight: 56,
    paddingHorizontal: t.space.lg,
    borderRadius: t.radii.lg,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: t.colors.borderStrong,
  },
  boxDone: {
    borderColor: t.colors.successBorder,
    backgroundColor: t.colors.successSoft,
  },
  boxFailed: { borderColor: t.colors.danger },
  flexShrink: { flexShrink: 1 },
}));
