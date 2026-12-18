import React, { useState, type RefObject } from 'react';
import { View } from 'react-native';
import {
  apiErrorMessage,
  useSubmitSimTaskMutation,
  type SimTask,
} from '@services/api/earn';
import { makeStyles } from '@theme';
import {
  Button,
  Chip,
  Note,
  Sheet,
  Text,
  TextField,
  toast,
  type SheetRef,
} from '@ui';
import { UploadBox } from './UploadBox';

type Props = {
  sheetRef: RefObject<SheetRef | null>;
  simulationId: string;
  task: SimTask | null;
  total: number;
};

const SAMPLE_FILES = [
  'scenario_notes.pdf',
  'findings_report.pdf',
  'solution_plan.pdf',
  'final_report.pdf',
  'final_presentation.pdf',
];

/** Start a task: a one-line answer (done at once) or an upload (sent for review). */
export function SimTaskSheet({ sheetRef, simulationId, task, total }: Props) {
  const styles = useStyles();
  const [answer, setAnswer] = useState('');
  const [file, setFile] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submit, { isLoading }] = useSubmitSimTaskMutation();

  const reset = () => {
    setAnswer('');
    setFile(null);
    setError(null);
  };

  const send = async () => {
    if (!task) return;
    if (task.input === 'answer' && answer.trim().length < 15) {
      return setError('Please write at least 15 characters.');
    }
    if (task.input === 'upload' && !file) {
      return setError('Upload your file first.');
    }
    setError(null);
    try {
      await submit({
        simulationId,
        taskId: task.id,
        answer: task.input === 'answer' ? answer.trim() : undefined,
        fileName: file ?? undefined,
      }).unwrap();
      sheetRef.current?.dismiss();
      toast.success(
        task.input === 'answer'
          ? `Task ${task.index + 1} done.${
              task.index === 0 ? ' Your mentor is being assigned.' : ''
            }`
          : 'Submitted. Your mentor will review it.',
      );
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  };

  return (
    <Sheet ref={sheetRef} onDismiss={reset} testID="simTask.sheet">
      {task ? (
        <View style={styles.col}>
          <Chip label={`Task ${task.index + 1} of ${total}`} />
          <Text variant="headline">{task.title}</Text>
          <Note>{task.prompt}</Note>
          {task.input === 'answer' ? (
            <TextField
              inSheet
              label="Your answer"
              placeholder="For example: get 200 students to try the brand"
              value={answer}
              onChangeText={setAnswer}
              error={error ?? undefined}
              testID="simTask.answer"
            />
          ) : (
            <>
              <UploadBox
                label="Upload your work"
                sampleName={SAMPLE_FILES[task.index] ?? 'my_work.pdf'}
                value={file}
                onChange={name => {
                  setFile(name);
                  setError(null);
                }}
                testID="simTask.upload"
              />
              {error ? (
                <Text variant="body" color="dangerText">
                  {error}
                </Text>
              ) : null}
            </>
          )}
          <Button
            label={
              task.input === 'answer'
                ? 'Mark task as done'
                : 'Submit for review'
            }
            onPress={send}
            loading={isLoading}
            style={styles.full}
            testID="simTask.submit"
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
