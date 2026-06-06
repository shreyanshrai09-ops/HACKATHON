import { useTraffic } from '../../context/useTraffic';
import { LANE_CONFIG, FIXED_TIMER_DURATION, MODES } from '../../utils/constants';
import { computeImprovement } from '../../utils/densityUtils';
import ImprovementBadge from './ImprovementBadge';
import './ComparisonPanel.css';

export default function ComparisonPanel() {
  const { trafficData, fixedTimerState, activeMode } = useTraffic();

  const tsCleared = trafficData?.session_vehicles_cleared ?? 0;
  const fixedCleared = fixedTimerState?.vehiclesCleared ?? 0;
  const improvement = computeImprovement(tsCleared, fixedCleared);

  const tsActiveLane = trafficData?.active_lane ?? '—';
  const fixedActiveLane = fixedTimerState?.activeLane ?? '—';

  const tsGreenTime = tsActiveLane !== '—'
    ? (trafficData?.lanes?.[tsActiveLane]?.green_time ?? 0)
    : 0;

  const tsWaitTime = trafficData ? Math.round(
    Object.values(trafficData?.lanes ?? {})
      .reduce((s, l) => s + (l.wait_time ?? 0), 0) /
    Math.max(Object.keys(trafficData?.lanes ?? {}).length, 1)
  ) : 0;

  const fixedWaitTime = fixedTimerState?.avgWaitTime ?? 85;

  // Fuel idling waste: 0.00035 L per vehicle-second idling
  const fixedFuelWaste = (fixedCleared * fixedWaitTime * 0.00035).toFixed(2);
  const fixedCO2 = (fixedCleared * fixedWaitTime * 0.00035 * 2.3).toFixed(2);

  const tsFuelWaste = (tsCleared * tsWaitTime * 0.00035).toFixed(2);
  const tsCO2 = (tsCleared * tsWaitTime * 0.00035 * 2.3).toFixed(2);

  const rotationText = activeMode === MODES.THREE_WAY_N
    ? 'lane = rotate(N→E→W)'
    : activeMode === MODES.THREE_WAY_S
    ? 'lane = rotate(S→E→W)'
    : activeMode === MODES.THREE_WAY_E
    ? 'lane = rotate(N→S→E)'
    : 'lane = rotate(N→E→S→W)';

  return (
    <div className="comparison-panel card panel-3" id="comparison-panel">
      <div className="section-header">
        <span className="section-dot" style={{ background: 'var(--accent-secondary)' }} />
        <span className="section-title">Fixed Timer vs TrafficSense</span>
        <span className="comparison-live-tag">LIVE</span>
      </div>

      <div className="comparison-columns">
        {/* ── Fixed Timer Column ── */}
        <div className="comparison-col col-fixed" id="col-fixed-timer">
          <div className="col-header">
            <div className="col-badge badge-fixed">FIXED TIMER</div>
            <div className="col-subtitle">60s per lane · rotating</div>
          </div>

          <div className="col-lane-display">
            <div
              className="col-active-lane"
              style={{ color: LANE_CONFIG[fixedActiveLane]?.color ?? 'var(--text-muted)' }}
            >
              {fixedActiveLane !== '—' ? LANE_CONFIG[fixedActiveLane]?.label : '—'}
            </div>
            <div className="col-lane-label">Active Lane</div>
          </div>

          <div className="col-countdown">
            <div className="countdown-ring fixed-ring">
              <svg viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="26" fill="none" stroke="var(--bg-elevated)" strokeWidth="4" />
                <circle
                  cx="30" cy="30" r="26"
                  fill="none"
                  stroke="var(--signal-red)"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 26}`}
                  strokeDashoffset={`${2 * Math.PI * 26 * (1 - (fixedTimerState?.timeRemaining ?? 60) / FIXED_TIMER_DURATION)}`}
                  style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s linear' }}
                />
              </svg>
              <div className="countdown-num text-mono">
                {fixedTimerState?.timeRemaining ?? 60}
              </div>
            </div>
            <div className="countdown-label">seconds remaining</div>
          </div>

          <div className="col-stats">
            <div className="col-stat">
              <div className="col-stat-val text-mono">{fixedCleared}</div>
              <div className="col-stat-label">Vehicles Cleared</div>
            </div>
            <div className="col-stat">
              <div className="col-stat-val text-mono">{fixedWaitTime}s</div>
              <div className="col-stat-label">Avg Wait Time</div>
            </div>
            <div className="col-stat">
              <div className="col-stat-val text-mono text-red">{fixedFuelWaste}L</div>
              <div className="col-stat-label">Fuel Waste</div>
            </div>
            <div className="col-stat" style={{ gridColumn: 'span 2' }}>
              <div className="col-stat-val text-mono text-red">{fixedCO2}kg</div>
              <div className="col-stat-label">CO2 Emitted</div>
            </div>
          </div>

          <div className="col-algorithm">
            <code className="algo-code">
              green = 60s<br />
              {rotationText}
            </code>
          </div>
        </div>

        {/* ── VS Divider ── */}
        <div className="vs-divider">
          <div className="vs-line" />
          <div className="vs-badge">VS</div>
          <div className="vs-line" />
          {Number(improvement) > 0 && (
            <div className="vs-arrow">→</div>
          )}
        </div>

        {/* ── TrafficSense Column ── */}
        <div className="comparison-col col-trafficsense" id="col-trafficsense">
          <div className="col-header">
            <div className="col-badge badge-ts">TRAFFICSENSE</div>
            <div className="col-subtitle">density-adaptive · priority queue</div>
          </div>

          <div className="col-lane-display">
            <div
              className="col-active-lane ts-lane"
              style={{ color: LANE_CONFIG[tsActiveLane]?.color ?? 'var(--text-muted)' }}
            >
              {tsActiveLane !== '—' ? LANE_CONFIG[tsActiveLane]?.label : '—'}
            </div>
            <div className="col-lane-label">Active Lane</div>
          </div>

          <div className="col-countdown">
            <div className="countdown-ring ts-ring">
              <svg viewBox="0 0 60 60">
                <circle cx="30" cy="30" r="26" fill="none" stroke="var(--bg-elevated)" strokeWidth="4" />
                <circle
                  cx="30" cy="30" r="26"
                  fill="none"
                  stroke="#C46A3D"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 26}`}
                  strokeDashoffset="0"
                  style={{
                    transform: 'rotate(-90deg)',
                    transformOrigin: 'center',
                    filter: 'drop-shadow(0 0 4px rgba(196,106,61,0.6))',
                  }}
                />
              </svg>
              <div className="countdown-num text-mono ts-num">
                {tsGreenTime}
              </div>
            </div>
            <div className="countdown-label">adaptive green time</div>
          </div>

          <div className="col-stats">
            <div className="col-stat">
              <div className="col-stat-val text-mono ts-value">{tsCleared}</div>
              <div className="col-stat-label">Vehicles Cleared</div>
            </div>
            <div className="col-stat">
              <div className="col-stat-val text-mono">
                {tsWaitTime}s
              </div>
              <div className="col-stat-label">Avg Wait Time</div>
            </div>
            <div className="col-stat">
              <div className="col-stat-val text-mono text-green">{tsFuelWaste}L</div>
              <div className="col-stat-label">Fuel Waste</div>
            </div>
            <div className="col-stat" style={{ gridColumn: 'span 2' }}>
              <div className="col-stat-val text-mono text-green">{tsCO2}kg</div>
              <div className="col-stat-label">CO2 Emitted</div>
            </div>
          </div>

          <div className="col-algorithm">
            <code className="algo-code ts-algo">
              green = 15 + (ρ × 0.45)<br />
              lane = max-heap(density)
            </code>
          </div>
        </div>
      </div>

      {/* ── Improvement Badge ── */}
      <ImprovementBadge
        improvement={improvement}
        tsCleared={tsCleared}
        fixedCleared={fixedCleared}
      />
    </div>
  );
}
