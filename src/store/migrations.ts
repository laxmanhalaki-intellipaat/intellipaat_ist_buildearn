import type { MigrationManifest, PersistedState } from 'redux-persist';

/**
 * Bump `version` in persistConfig and add a step here whenever a persisted
 * slice changes shape. Each key migrates FROM version (key - 1) TO key.
 */
export const migrations: MigrationManifest = {
  1: (state: PersistedState) => state,
};
