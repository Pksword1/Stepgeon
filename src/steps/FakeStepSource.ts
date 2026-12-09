import type { StepSource } from './StepSource';

interface StepEntry {
  at: number;
  count: number;
}

/**
 * In-memory step source for the web preview, dev builds and tests.
 * Steps are timestamped so window queries behave like the real thing.
 */
export class FakeStepSource implements StepSource {
  readonly kind = 'fake' as const;
  private entries: StepEntry[] = [];
  private granted: boolean;
  private available: boolean;

  constructor(opts: { granted?: boolean; available?: boolean } = {}) {
    this.granted = opts.granted ?? true;
    this.available = opts.available ?? true;
  }

  /**
   * Record `count` steps at time `at`. Defaults to 1ms ago so a sync started
   * in the same millisecond (window end is exclusive) still counts them.
   */
  addSteps(count: number, at: Date = new Date(Date.now() - 1)): void {
    this.entries.push({ at: at.getTime(), count });
  }

  clear(): void {
    this.entries = [];
  }

  setGranted(granted: boolean): void {
    this.granted = granted;
  }

  async isAvailable(): Promise<boolean> {
    return this.available;
  }

  async hasPermission(): Promise<boolean> {
    return this.available && this.granted;
  }

  async requestPermission(): Promise<boolean> {
    if (this.available) this.granted = true;
    return this.hasPermission();
  }

  async getStepsBetween(start: Date, end: Date): Promise<number> {
    const s = start.getTime();
    const e = end.getTime();
    return this.entries
      .filter((x) => x.at >= s && x.at < e)
      .reduce((sum, x) => sum + x.count, 0);
  }
}
