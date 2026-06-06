import { SIGNAL_STATES } from './constants';

/**
 * Returns CSS variable string for a signal state.
 */
export function signalToColor(state) {
  switch (state) {
    case SIGNAL_STATES.GREEN:  return 'var(--signal-green)';
    case SIGNAL_STATES.YELLOW: return 'var(--signal-yellow)';
    case SIGNAL_STATES.RED:    return 'var(--signal-red)';
    default:                   return 'var(--signal-off)';
  }
}

/**
 * Returns the animation name for an active signal bulb.
 */
export function signalToAnimation(state) {
  switch (state) {
    case SIGNAL_STATES.GREEN:  return 'signal-green-glow 2s ease-in-out infinite';
    case SIGNAL_STATES.YELLOW: return 'signal-yellow-glow 1s ease-in-out infinite';
    case SIGNAL_STATES.RED:    return 'signal-red-glow 3s ease-in-out infinite';
    default:                   return 'none';
  }
}

/**
 * Returns dim background color for inactive bulbs in a given signal state.
 */
export function signalBulbDim(bulbColor, activeState) {
  const map = {
    green:  SIGNAL_STATES.GREEN,
    yellow: SIGNAL_STATES.YELLOW,
    red:    SIGNAL_STATES.RED,
  };
  return map[bulbColor] === activeState
    ? signalToColor(activeState)
    : 'var(--signal-off)';
}

/**
 * Returns a human-readable label for a signal state.
 */
export function signalLabel(state) {
  switch (state) {
    case SIGNAL_STATES.GREEN:  return 'GO';
    case SIGNAL_STATES.YELLOW: return 'WAIT';
    case SIGNAL_STATES.RED:    return 'STOP';
    default:                   return '—';
  }
}
