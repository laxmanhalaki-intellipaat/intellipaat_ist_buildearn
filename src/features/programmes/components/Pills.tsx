import React from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import type { Track } from '@services/api/earn';
import { Chip } from '@ui';
import { STATUS_TONE, type StatusLabel } from '../utils/display';

/** BUILD (blue) / RUN (teal) tag (prototype pTag). */
export function TrackTag({
  track,
  style,
}: {
  track: Track;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <Chip
      label={track}
      tone={track === 'BUILD' ? 'build' : 'run'}
      style={style}
    />
  );
}

/** Open / Closing soon / Applied / Shortlisted … (prototype stPill). */
export function StatusPill({ status }: { status: StatusLabel }) {
  return <Chip label={status} tone={STATUS_TONE[status]} />;
}
