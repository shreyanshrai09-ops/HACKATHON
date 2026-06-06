import DensityBarChart from './DensityBarChart';
import WaitTimeLineChart from './WaitTimeLineChart';
import { useTraffic } from '../../context/useTraffic';
import { LANE_CONFIG, MODE_LANES } from '../../utils/constants';
import { densityToColor, densityToLabel } from '../../utils/densityUtils';
import './LiveDashboard.css';

export default function LiveDashboard() {
  const { trafficData, history, sessionStats, activeMode } = useTraffic();
  const lanes = trafficData?.lanes ?? {};
  const activeLanes = MODE_LANES[activeMode] ?? ['N', 'S', 'E', 'W'];

  return (
    <div className="dashboard-panel card panel-2" id="live-dashboard">
      <div className="section-header">
        <span className="section-dot" style={{ background: 'var(--accent-primary)' }} />
        <span className="section-title">Live Dashboard</span>
        <div className="live-dot" style={{ marginLeft: 'auto' }} />
        <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>1s refresh</span>
      </div>

      {/* Quick Stats Row */}
      <div className="dashboard-quick-stats" style={{ '--cols': activeLanes.length }}>
        {activeLanes.map(lane => {
          const d = lanes[lane] ?? {};
          const color = densityToColor(d.density ?? 0);
          return (
            <div
              key={lane}
              className={`quick-stat-pill ${d.signal === 'green' ? 'qs-active' : ''}`}
              id={`quick-stat-${lane.toLowerCase()}`}
            >
              <span className="qs-lane" style={{ color: LANE_CONFIG[lane].color }}>
                {LANE_CONFIG[lane].shortLabel}
              </span>
              <span className="qs-density text-mono" style={{ color }}>
                {d.density ?? 0}
              </span>
              <span className="qs-label">{densityToLabel(d.density ?? 0)}</span>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="dashboard-charts">
        <div className="chart-card">
          <div className="chart-label">Lane Density Score</div>
          <DensityBarChart trafficData={trafficData} activeMode={activeMode} />
        </div>

        <div className="chart-card">
          <div className="chart-label">Average Wait Time (session)</div>
          <WaitTimeLineChart history={history} />
        </div>
      </div>

      {/* Session info footer */}
      <div className="dashboard-footer">
        <div className="footer-stat">
          <span className="text-mono" style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>
            {sessionStats.peakDensity}
          </span>
          <span className="footer-label">Peak Density</span>
        </div>
        <div className="footer-stat">
          <span className="text-mono" style={{ fontWeight: 700 }}>
            {history.length > 0
              ? Math.round(history[history.length - 1]?.avgWaitTime ?? 0)
              : '—'}s
          </span>
          <span className="footer-label">Current Avg Wait</span>
        </div>
        <div className="footer-stat">
          <span className="text-mono" style={{ color: 'var(--accent-secondary)', fontWeight: 700 }}>
            {trafficData?.session_vehicles_cleared ?? 0}
          </span>
          <span className="footer-label">Total Cleared</span>
        </div>
      </div>
    </div>
  );
}

