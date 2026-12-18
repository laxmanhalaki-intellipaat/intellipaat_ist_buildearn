import React, { type ReactNode } from 'react';
import { View } from 'react-native';
import { makeStyles } from '@theme';
import { ErrorState } from '../ErrorState';
import { Skeleton } from '../Skeleton';

type Props = {
  /** first load, nothing to show yet */
  loading: boolean;
  /** failed with nothing to show: the message, else null */
  error?: string | null;
  onRetry?: () => void;
  retrying?: boolean;
  /** placeholder blocks while loading (heights in pt) */
  skeleton?: number[];
  children: ReactNode;
  testID?: string;
};

/** Skeleton while loading, an error with Retry when the first load failed, else the content. */
export function LoadState({
  loading,
  error,
  onRetry,
  retrying,
  skeleton = [140, 90, 90],
  children,
  testID,
}: Props) {
  const styles = useStyles();
  if (loading) {
    return (
      <View
        style={styles.col}
        testID={testID ? `${testID}.loading` : undefined}
      >
        {skeleton.map((h, i) => (
          <Skeleton key={i} height={h} radius={16} />
        ))}
      </View>
    );
  }
  if (error) {
    return (
      <ErrorState
        message={error}
        onRetry={onRetry}
        retrying={retrying}
        testID={testID ? `${testID}.error` : undefined}
      />
    );
  }
  return <>{children}</>;
}

const useStyles = makeStyles(t => ({
  col: { gap: t.space.md },
}));
