import { useCallback, useRef } from 'react';
import { useFocusEffect } from '@react-navigation/native';

/**
 * Refetch when the screen comes back into focus (not on the first focus:
 * the query has just loaded). Mentor reviews and decisions happen on the
 * server, so coming back to a screen shows them.
 */
export function useRefetchOnFocus(refetch: () => unknown) {
  const first = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (first.current) {
        first.current = false;
        return;
      }
      try {
        refetch();
      } catch {
        // query not started yet (skipped): nothing to refresh
      }
    }, [refetch]),
  );
}
