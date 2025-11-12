/**
 * Mapping table: Charge Speed Percentage → Frame Reduction
 * Base: 0% charge speed = 60 frames, reduction = 60 - current_frames
 */
const CHARGE_SPEED_TO_FRAME_REDUCTION: { [key: number]: number } = {
  0: 0, // 60 frames → 0 reduction
  1: 0, // 60 frames → 0 reduction
  2: 2, // 58 frames → 2 reduction
  3: 2, // 58 frames → 2 reduction
  4: 2, // 58 frames → 2 reduction
  5: 4, // 56 frames → 4 reduction
  6: 4, // 56 frames → 4 reduction
  7: 4, // 56 frames → 4 reduction
  8: 6, // 54 frames → 6 reduction
  9: 6, // 54 frames → 6 reduction
  10: 6, // 54 frames → 6 reduction
  11: 8, // 52 frames → 8 reduction
  12: 8, // 52 frames → 8 reduction
  13: 8, // 52 frames → 8 reduction
  14: 8, // 52 frames → 8 reduction
  15: 10, // 50 frames → 10 reduction
  16: 10, // 50 frames → 10 reduction
  17: 10, // 50 frames → 10 reduction
  18: 12, // 48 frames → 12 reduction
  19: 12, // 48 frames → 12 reduction
  20: 12, // 48 frames → 12 reduction
  21: 14, // 46 frames → 14 reduction
  22: 14, // 46 frames → 14 reduction
  23: 14, // 46 frames → 14 reduction
  24: 14, // 46 frames → 14 reduction
  25: 16, // 44 frames → 16 reduction
  26: 16, // 44 frames → 16 reduction
  27: 16, // 44 frames → 16 reduction
  28: 18, // 42 frames → 18 reduction
  29: 18, // 42 frames → 18 reduction
  30: 18, // 42 frames → 18 reduction
  31: 20, // 40 frames → 20 reduction
  32: 20, // 40 frames → 20 reduction
  33: 20, // 40 frames → 20 reduction
  34: 20, // 40 frames → 20 reduction
  35: 22, // 38 frames → 22 reduction
  36: 22, // 38 frames → 22 reduction
  37: 22, // 38 frames → 22 reduction
  38: 24, // 36 frames → 24 reduction
  39: 24, // 36 frames → 24 reduction
  40: 24, // 36 frames → 24 reduction
  41: 26, // 34 frames → 26 reduction
  42: 26, // 34 frames → 26 reduction
  43: 26, // 34 frames → 26 reduction
  44: 28, // 32 frames → 28 reduction
  45: 28, // 32 frames → 28 reduction
  46: 28, // 32 frames → 28 reduction
};

// Equipment speed values
export type SpeedValue =
  | '0'
  | '1.98'
  | '2.28'
  | '2.57'
  | '2.86'
  | '3.16'
  | '3.45'
  | '3.75'
  | '4.04'
  | '4.33'
  | '4.63'
  | '4.92'
  | '5.21'
  | '5.51'
  | '5.80'
  | '6.09';

// Adjutant cube speed values
export type AdjutantSpeedValue = '0' | '1.06' | '1.59' | '2.12';

// Quantum cube efficiency values
export type QuantumEfficiencyValue = '0' | '2.33' | '3.5' | '4.66';

// Define cube types with their respective value constraints
export type CubeConfig =
  | { cubeType: 'none'; cubeValue: '0' }
  | { cubeType: 'adjutant'; cubeValue: AdjutantSpeedValue }
  | { cubeType: 'quantum'; cubeValue: QuantumEfficiencyValue };

/**
 * Character charge speed configuration interface with type-safe cube configuration
 */
export interface CharacterConfig {
  speed1: SpeedValue;
  speed2: SpeedValue;
  speed3: SpeedValue;
  speed4: SpeedValue;
  cube: CubeConfig;
  scarletCounterAttackEnabled?: boolean; // Enable/disable Scarlet's counter attack charge (014)
}

/**
 * Get frame reduction based on charge speed percentage
 * @param chargeSpeedPercent Charge speed percentage (0-27)
 * @returns Frame reduction (0-16)
 */
export function getFrameReduction(chargeSpeedPercent: number): number {
  // Clamp the value to valid range
  const clampedPercent = Math.max(0, Math.min(46, Math.floor(chargeSpeedPercent)));
  return CHARGE_SPEED_TO_FRAME_REDUCTION[clampedPercent] || 0;
}

/**
 * Get current frames based on charge speed percentage
 * @param chargeSpeedPercent Charge speed percentage (0-27)
 * @returns Current frames (44-60)
 */
export function getCurrentFrames(chargeSpeedPercent: number): number {
  const frameReduction = getFrameReduction(chargeSpeedPercent);
  return 60 - frameReduction;
}

/**
 * Calculate total charge speed using the specific algorithm:
 * 1. Group same values together and add them
 * 2. Round each group's sum to the nearest integer
 * 3. Add all rounded results together
 *
 * @param values Array of charge speed values (as strings)
 * @returns Total charge speed as integer
 *
 * @example
 * calculateTotalChargeSpeed(['1.98', '1.98', '2.28', '2.28', '3.16'])
 * // Step 1: Group and add
 * // 1.98 group: 1.98 + 1.98 = 3.96
 * // 2.28 group: 2.28 + 2.28 = 4.56
 * // 3.16 group: 3.16 = 3.16
 * // Step 2: Round each group
 * // 3.96 → 4, 4.56 → 5, 3.16 → 3
 * // Step 3: Sum rounded results
 * // 4 + 5 + 3 = 12
 */
export function calculateTotalChargeSpeed(values: string[], otherSpeedValues?: number[]): number {
  // Convert strings to numbers and filter out invalid values
  const numericValues = values.map(v => parseFloat(v) || 0).filter(v => v > 0);

  if (otherSpeedValues) {
    numericValues.push(...otherSpeedValues);
  }

  if (numericValues.length === 0) {
    return 0;
  }

  // Step 1: Group same values together and calculate sum for each group
  const groupSums = new Map<number, number>();

  for (const value of numericValues) {
    if (groupSums.has(value)) {
      groupSums.set(value, groupSums.get(value)! + value);
    } else {
      groupSums.set(value, value);
    }
  }

  // Step 2: Round each group's sum to nearest integer
  const roundedSums = Array.from(groupSums.values()).map(sum => Math.round(sum));

  // Step 3: Add all rounded results together
  return roundedSums.reduce((total, roundedSum) => total + roundedSum, 0);
}

/**
 * Calculate total charge speed from charge speed configuration object
 * @param config CharacterConfig object
 * @returns Total charge speed as integer
 */
export function calculateTotalChargeSpeedFromConfig(
  config: CharacterConfig,
  otherSpeedValues?: number[]
): number {
  // Only include adjutant cube speed in charge speed calculation
  const cubeValue = config.cube.cubeType === 'adjutant' ? config.cube.cubeValue : '0';
  const values = [config.speed1, config.speed2, config.speed3, config.speed4, cubeValue];
  return calculateTotalChargeSpeed(values, otherSpeedValues);
}

/**
 * Helper function to get the default configuration
 */
export function getDefaultCharacterConfig(): CharacterConfig {
  return {
    speed1: '0',
    speed2: '0',
    speed3: '0',
    speed4: '0',
    cube: { cubeType: 'none', cubeValue: '0' },
  };
}
