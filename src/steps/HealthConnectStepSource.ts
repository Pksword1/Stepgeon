import {
  aggregateRecord,
  getGrantedPermissions,
  getSdkStatus,
  initialize,
  openHealthConnectSettings,
  requestPermission,
  SdkAvailabilityStatus,
} from 'react-native-health-connect';

import type { StepSource } from './StepSource';

const STEPS_READ = { accessType: 'read', recordType: 'Steps' } as const;

/** Android Health Connect implementation. Only import on Android. */
export class HealthConnectStepSource implements StepSource {
  readonly kind = 'health-connect' as const;
  private initialized = false;

  private async ensureInitialized(): Promise<boolean> {
    if (!this.initialized) {
      this.initialized = await initialize();
    }
    return this.initialized;
  }

  async isAvailable(): Promise<boolean> {
    try {
      const status = await getSdkStatus();
      return status === SdkAvailabilityStatus.SDK_AVAILABLE && (await this.ensureInitialized());
    } catch {
      return false;
    }
  }

  async hasPermission(): Promise<boolean> {
    if (!(await this.ensureInitialized())) return false;
    const granted = await getGrantedPermissions();
    return granted.some((p) => p.accessType === 'read' && 'recordType' in p && p.recordType === 'Steps');
  }

  async requestPermission(): Promise<boolean> {
    if (!(await this.ensureInitialized())) return false;
    const granted = await requestPermission([STEPS_READ]);
    return granted.some((p) => p.accessType === 'read' && 'recordType' in p && p.recordType === 'Steps');
  }

  async getStepsBetween(start: Date, end: Date): Promise<number> {
    if (!(await this.ensureInitialized())) return 0;
    const result = await aggregateRecord({
      recordType: 'Steps',
      timeRangeFilter: {
        operator: 'between',
        startTime: start.toISOString(),
        endTime: end.toISOString(),
      },
    });
    return result.COUNT_TOTAL ?? 0;
  }

  openSettings(): void {
    openHealthConnectSettings();
  }
}
