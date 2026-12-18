import { createMigrate, type PersistConfig } from 'redux-persist';
import { PERSIST_KEY } from '@config/constants';
import { reduxPersistStorage } from '@services/storage/reduxPersistStorage';
import { migrations } from './migrations';
import type { AppReducerState } from './rootReducer';

export const rootPersistConfig: PersistConfig<AppReducerState> = {
  key: PERSIST_KEY,
  version: 1,
  storage: reduxPersistStorage,
  // Only whitelisted slices are persisted. The API cache (earnApi) is not:
  // screens refetch on open. Never persist live session state.
  whitelist: ['auth', 'preferences'],
  migrate: createMigrate(migrations, { debug: false }),
  // MMKV reads are synchronous: no rehydrate timeout (its 5 s timer is never
  // cleared, which also left a dangling handle in every Jest suite).
  timeout: 0,
};
