import { Platform } from 'react-native';

import { FakeStepSource } from './FakeStepSource';
import type { StepSource } from './StepSource';

export type { StepSource } from './StepSource';
export { FakeStepSource } from './FakeStepSource';
export * from './sync';

let instance: StepSource | null = null;

/**
 * Health Connect on Android; a shared FakeStepSource everywhere else (web
 * preview). The native module is required lazily so web/Jest never load it.
 */
export function getStepSource(): StepSource {
  if (!instance) {
    if (Platform.OS === 'android') {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { HealthConnectStepSource } = require('./HealthConnectStepSource') as typeof import('./HealthConnectStepSource');
      instance = new HealthConnectStepSource();
    } else {
      instance = new FakeStepSource();
    }
  }
  return instance;
}
