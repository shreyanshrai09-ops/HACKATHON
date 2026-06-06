import { BASE_TIME, WEIGHT_FACTOR, DENSITY_LOW, DENSITY_HIGH } from './constants';

/**
 * Compute green time for a lane given its density score.
 * Formula: green_time = BASE_TIME + (density_score × WEIGHT_FACTOR)
 */
export function computeGreenTime(densityScore) {
  return Math.round(BASE_TIME + densityScore * WEIGHT_FACTOR);
}

/**
 * Returns the CSS color for a density value (green → amber → red).
 */
export function densityToColor(density) {
  if (density <= DENSITY_LOW)  return 'var(--density-low)';
  if (density <= DENSITY_HIGH) return 'var(--density-mid)';
  return 'var(--density-high)';
}

/**
 * Returns a text descriptor for a density value.
 */
export function densityToLabel(density) {
  if (density === 0)             return 'Empty';
  if (density <= DENSITY_LOW)   return 'Light';
  if (density <= DENSITY_HIGH)  return 'Moderate';
  return 'Heavy';
}

/**
 * Compute estimated vehicles cleared from density and green time.
 * Rough model: 1 weighted unit ≈ 0.3 vehicles per second of green
 */
export function estimateVehiclesCleared(density, greenTime) {
  const vehicles = Math.round((density / 100) * greenTime * 0.4);
  return Math.max(0, vehicles);
}

/**
 * Clamp a number between min and max.
 */
export function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

/**
 * Format seconds as MM:SS
 */
export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Compute improvement percentage between two values.
 */
export function computeImprovement(trafficsenseValue, fixedValue) {
  if (fixedValue === 0) return 0;
  return ((trafficsenseValue - fixedValue) / fixedValue * 100).toFixed(1);
}
