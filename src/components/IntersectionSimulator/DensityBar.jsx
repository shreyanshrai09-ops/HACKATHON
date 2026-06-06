import { densityToColor, densityToLabel } from '../../utils/densityUtils';
import './IntersectionSimulator.css';

/**
 * DensityBar — animated fill bar showing lane density.
 * Vertical for N/S lanes, horizontal for E/W lanes.
 */
export default function DensityBar({ lane, data, orientation = 'vertical' }) {
  const { density = 0, vehicle_count = 0 } = data;
  const color = densityToColor(density);
  const label = densityToLabel(density);

  if (orientation === 'horizontal') {
    return (
      <div className="density-bar-h-wrap" id={`density-bar-${lane.toLowerCase()}`}>
        <div className="density-bar-h-track">
          <div
            className="density-bar-h-fill"
            style={{
              width: `${density}%`,
              background: `linear-gradient(90deg, ${color}88, ${color})`,
              boxShadow: density > 60 ? `0 0 8px ${color}66` : 'none',
            }}
          />
        </div>
        <div className="density-bar-info-h">
          <span className="text-mono" style={{ color, fontSize: '0.75rem', fontWeight: 700 }}>
            {density}
          </span>
          <span className="density-label-small">{label}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="density-bar-v-wrap" id={`density-bar-v-${lane.toLowerCase()}`}>
      <div className="density-bar-v-track">
        <div
          className="density-bar-v-fill"
          style={{
            height: `${density}%`,
            background: `linear-gradient(180deg, ${color}, ${color}88)`,
            boxShadow: density > 60 ? `0 -4px 12px ${color}66` : 'none',
          }}
        />
        {/* Vehicle count markers */}
        {[25, 50, 75].map(mark => (
          <div
            key={mark}
            className="density-mark"
            style={{ bottom: `${mark}%` }}
          />
        ))}
      </div>
      <div className="density-bar-info-v">
        <span className="text-mono" style={{ color, fontSize: '0.8rem', fontWeight: 700 }}>
          {density}%
        </span>
        <span className="density-count">{vehicle_count}v</span>
      </div>
    </div>
  );
}
