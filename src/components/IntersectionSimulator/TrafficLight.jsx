import { signalToColor, signalToAnimation, signalLabel } from '../../utils/signalUtils';
import { LANE_CONFIG } from '../../utils/constants';
import './IntersectionSimulator.css';

/**
 * TrafficLight — renders a 3-bulb traffic signal for one lane.
 * The active bulb glows; inactive bulbs are dimmed.
 */
export default function TrafficLight({ lane, data }) {
  const { signal = 'red', green_time = 15 } = data;
  const config = LANE_CONFIG[lane];

  return (
    <div className="traffic-light-wrap" id={`traffic-light-${lane.toLowerCase()}`}>
      <div className="traffic-light-label" style={{ color: config.color }}>
        {config.label}
      </div>

      <div className={`traffic-light-housing ${signal === 'green' ? 'light-active' : ''}`}>
        {/* Red bulb */}
        <div
          className="traffic-bulb"
          style={{
            background: signal === 'red' ? 'var(--signal-red)' : 'var(--signal-off)',
            boxShadow: signal === 'red'
              ? '0 0 12px 4px var(--signal-red-glow)'
              : 'none',
            animation: signal === 'red' ? 'signal-red-glow 3s ease-in-out infinite' : 'none',
          }}
        />
        {/* Yellow bulb */}
        <div
          className="traffic-bulb"
          style={{
            background: signal === 'yellow' ? 'var(--signal-yellow)' : 'var(--signal-off)',
            boxShadow: signal === 'yellow'
              ? '0 0 14px 5px var(--signal-yellow-glow)'
              : 'none',
            animation: signal === 'yellow' ? 'signal-yellow-glow 1s ease-in-out infinite' : 'none',
          }}
        />
        {/* Green bulb */}
        <div
          className="traffic-bulb"
          style={{
            background: signal === 'green' ? 'var(--signal-green)' : 'var(--signal-off)',
            boxShadow: signal === 'green'
              ? '0 0 16px 6px var(--signal-green-glow)'
              : 'none',
            animation: signal === 'green' ? 'signal-green-glow 2s ease-in-out infinite' : 'none',
          }}
        />
      </div>

      <div className={`traffic-light-state state-${signal}`}>
        {signalLabel(signal)}
      </div>

      {signal === 'green' && (
        <div className="green-time-badge text-mono">
          {green_time}s
        </div>
      )}
    </div>
  );
}
