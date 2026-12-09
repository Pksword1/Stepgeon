/**
 * Abstraction over wherever real-world steps come from. The game never talks
 * to Health Connect directly, so web preview and tests can use a fake.
 */
export interface StepSource {
  readonly kind: 'health-connect' | 'fake';
  /** Whether the backing provider exists on this device. */
  isAvailable(): Promise<boolean>;
  hasPermission(): Promise<boolean>;
  /** Prompt the user for step read access. Resolves true if granted. */
  requestPermission(): Promise<boolean>;
  /** Total steps recorded in [start, end). */
  getStepsBetween(start: Date, end: Date): Promise<number>;
}
