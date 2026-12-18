import React, { useState, type RefObject } from 'react';
import { GitBranch, Play, Send } from 'lucide-react-native';
import { View } from 'react-native';
import { UploadBox } from '@features/programmes';
import {
  apiErrorMessage,
  useSubmitMilestoneMutation,
  type Milestone,
} from '@services/api/earn';
import { makeStyles, useTheme } from '@theme';
import { Button, Sheet, Text, TextField, toast, type SheetRef } from '@ui';

type Props = {
  sheetRef: RefObject<SheetRef | null>;
  projectId: string;
  milestone: Milestone | null;
  mentorFirstName: string;
};

const GITHUB = /^https:\/\/github\.com\/.+/;

/** Submit your work for the current milestone: repo, demo, files (prototype `submit`). */
export function SubmitMilestoneSheet({
  sheetRef,
  projectId,
  milestone,
  mentorFirstName,
}: Props) {
  const styles = useStyles();
  const { colors } = useTheme();
  const [repo, setRepo] = useState('');
  const [demo, setDemo] = useState('');
  const [file, setFile] = useState<string | null>(null);
  const [errors, setErrors] = useState<{
    repo?: string;
    demo?: string;
    form?: string;
  }>({});
  const [submit, { isLoading }] = useSubmitMilestoneMutation();

  const reset = () => {
    setRepo('');
    setDemo('');
    setFile(null);
    setErrors({});
  };

  const send = async () => {
    if (!milestone) return;
    const next: typeof errors = {};
    if (!GITHUB.test(repo.trim()))
      next.repo = 'Add a link that starts with https://github.com/';
    if (demo.trim() && !/^https?:\/\/.+/.test(demo.trim())) {
      next.demo = 'The demo link must start with https://';
    }
    setErrors(next);
    if (next.repo || next.demo) return;
    try {
      await submit({
        projectId,
        milestoneId: milestone.id,
        repoUrl: repo.trim(),
        demoUrl: demo.trim() || undefined,
        fileName: file ?? undefined,
      }).unwrap();
      sheetRef.current?.dismiss();
      toast.success(`Submitted. ${mentorFirstName} has been notified.`);
    } catch (e) {
      setErrors({ form: apiErrorMessage(e) });
    }
  };

  return (
    <Sheet ref={sheetRef} onDismiss={reset} scrollable testID="submit.sheet">
      {milestone ? (
        <View style={styles.col}>
          <View>
            <Text variant="headline">Submit your work</Text>
            <Text variant="body" color="textSecondary">
              {milestone.title} · Due {milestone.due}
            </Text>
          </View>
          <TextField
            inSheet
            label="Code repository link"
            placeholder="https://github.com/your-team/project"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={repo}
            onChangeText={setRepo}
            error={errors.repo}
            right={<GitBranch size={18} color={colors.textMuted} />}
            testID="submit.repo"
          />
          <TextField
            inSheet
            label="Demo link or recording"
            optional
            placeholder="https://"
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="url"
            value={demo}
            onChangeText={setDemo}
            error={errors.demo}
            right={<Play size={18} color={colors.textMuted} />}
            testID="submit.demo"
          />
          <UploadBox
            label="Upload files (optional)"
            sampleName="demo-walkthrough.mp4"
            value={file}
            onChange={setFile}
            testID="submit.upload"
          />
          {errors.form ? (
            <Text variant="body" color="dangerText" testID="submit.error">
              {errors.form}
            </Text>
          ) : null}
          <Button
            label="Submit for review"
            icon={Send}
            onPress={send}
            loading={isLoading}
            style={styles.full}
            testID="submit.send"
          />
        </View>
      ) : null}
    </Sheet>
  );
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.md },
  full: { alignSelf: 'stretch', height: 48, borderRadius: t.radii.md },
}));
