import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Tracks only user-initiated pull-to-refresh so background refetches
 * (e.g. `useRefetchOnFocus` when switching tabs) do not show the
 * `RefreshControl` spinner.
 */
export function usePullToRefresh(onRefresh: () => unknown) {
  const [refreshing, setRefreshing] = useState(false);
  const onRefreshRef = useRef(onRefresh);
  onRefreshRef.current = onRefresh;
  const alive = useRef(true);
  const busy = useRef(false);

  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  const handleRefresh = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    setRefreshing(true);
    try {
      await onRefreshRef.current();
    } catch {
      // Query state handles surfacing errors; pull-to-refresh only ends the spinner.
    } finally {
      busy.current = false;
      if (alive.current) setRefreshing(false);
    }
  }, []);

  return { refreshing, onRefresh: handleRefresh };
}
