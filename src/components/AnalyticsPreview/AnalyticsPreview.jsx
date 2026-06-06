import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, AreaChart, Area } from 'recharts';
import './AnalyticsPreview.css';

// Mock peak hour flow data
const hourlyData = [
  { hour: '06:00', volume: 340, co2_saved: 12 },
  { hour: '08:00', volume: 840, co2_saved: 28 },
  { hour: '10:00', volume: 620, co2_saved: 22 },
  { hour: '12:00', volume: 920, co2_saved: 31 },
  { hour: '14:00', volume: 750, co2_saved: 25 },
  { hour: '16:00', volume: 1240, co2_saved: 42 },
  { hour: '18:00', volume: 1480, co2_saved: 51 },
  { hour: '20:00', volume: 980, co2_saved: 34 },
  { hour: '22:00', volume: 510, co2_saved: 18 },
];

// Weekly congestion trend
const weeklyTrend = [
  { day: 'Mon', fixed: 85, smart: 48 },
  { day: 'Tue', fixed: 92, smart: 52 },
  { day: 'Wed', fixed: 78, smart: 41 },
  { day: 'Thu', fixed: 88, smart: 46 },
  { day: 'Fri', fixed: 95, smart: 58 },
  { day: 'Sat', fixed: 62, smart: 30 },
  { day: 'Sun', fixed: 45, smart: 22 },
];

function CountUp({ end, suffix = '', duration = 1.5, prefix = '' }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let startTime = null;
    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * end));
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    requestAnimationFrame(animate);
  }, [end, duration]);

  return <span className="text-mono">{prefix}{count.toLocaleString()}{suffix}</span>;
}

const tooltipStyle = {
  background: 'rgba(15, 15, 15, 0.95)',
  border: '1px solid rgba(255,255,255,0.08)',
  borderRadius: '8px',
  fontSize: '11px',
  color: 'var(--text-primary)'
};

export default function AnalyticsPreview() {
  const [inView, setInView] = useState(false);
  const [activeChart, setActiveChart] = useState('volume');

  return (
    <section className="landing-section analytics-preview-section" id="analytics-preview">
      <div className="section-intro">
        <span className="section-tag">Smart City Intelligence</span>
        <h2 className="section-title">Live Analytics & Pollution Impact</h2>
        <p className="section-desc">
          Automate high-level reporting. Track peak demand, compute system efficiency logs, monitor CO2 reduction, and visualize Before vs After smart signal improvements.
        </p>
      </div>

      <motion.div 
        onViewportEnter={() => setInView(true)}
        className="analytics-preview-container card"
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-100px" }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Metric Cards Row */}
        <div className="metrics-row">
          <div className="metric-stat">
            <span className="metric-label">Vehicles Cleared (Today)</span>
            <div className="metric-num">
              {inView ? <CountUp end={12480} /> : <span className="text-mono">0</span>}
            </div>
            <span className="metric-change success">↑ +14.2% vs yesterday</span>
          </div>

          <div className="metric-stat-sep" />

          <div className="metric-stat">
            <span className="metric-label">Avg Intersection Delay</span>
            <div className="metric-num">
              {inView ? <CountUp end={34} suffix="s" /> : <span className="text-mono">0s</span>}
            </div>
            <span className="metric-change success">↓ −28.4% reduction</span>
          </div>

          <div className="metric-stat-sep" />

          <div className="metric-stat">
            <span className="metric-label">CO2 Saved Today</span>
            <div className="metric-num" style={{ color: 'var(--signal-green)' }}>
              {inView ? <CountUp end={842} suffix=" kg" /> : <span className="text-mono">0 kg</span>}
            </div>
            <span className="metric-change success">↓ −23.1% emissions</span>
          </div>

          <div className="metric-stat-sep" />

          <div className="metric-stat">
            <span className="metric-label">Fuel Waste Reduced</span>
            <div className="metric-num" style={{ color: 'var(--accent-primary)' }}>
              {inView ? <CountUp end={367} suffix=" L" /> : <span className="text-mono">0 L</span>}
            </div>
            <span className="metric-change success">↑ AI signal optimization</span>
          </div>
        </div>

        {/* Chart Selector */}
        <div className="analytics-chart-wrapper">
          <div className="chart-header">
            <div>
              <h4 className="chart-title">
                {activeChart === 'volume' ? 'Peak Congestion Analysis' : 'Fixed Timer vs TrafficSense — Wait Time (s)'}
              </h4>
              <p className="chart-subtitle">
                {activeChart === 'volume' ? 'Vehicle volume & CO2 savings per hour' : '7-day average wait time comparison'}
              </p>
            </div>
            <div style={{ display: 'flex', gap: '6px' }}>
              <button
                onClick={() => setActiveChart('volume')}
                style={{
                  background: activeChart === 'volume' ? 'var(--accent-primary-dim)' : 'transparent',
                  border: `1px solid ${activeChart === 'volume' ? 'var(--accent-primary)' : 'var(--border)'}`,
                  color: activeChart === 'volume' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 10px',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Hourly Volume
              </button>
              <button
                onClick={() => setActiveChart('comparison')}
                style={{
                  background: activeChart === 'comparison' ? 'var(--accent-primary-dim)' : 'transparent',
                  border: `1px solid ${activeChart === 'comparison' ? 'var(--accent-primary)' : 'var(--border)'}`,
                  color: activeChart === 'comparison' ? 'var(--accent-primary)' : 'var(--text-muted)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '4px 10px',
                  fontSize: '0.65rem',
                  fontWeight: '700',
                  cursor: 'pointer'
                }}
              >
                Before vs After
              </button>
            </div>
          </div>

          <div className="chart-body" style={{ width: '100%', height: 260 }}>
            {activeChart === 'volume' ? (
              <ResponsiveContainer>
                <BarChart data={hourlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis 
                    dataKey="hour" 
                    stroke="var(--text-muted)" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="var(--text-muted)" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'rgba(255, 159, 28, 0.04)' }} />
                  <Bar 
                    dataKey="volume" 
                    fill="var(--accent-primary)" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={32}
                    name="Vehicle Volume"
                  />
                  <Bar 
                    dataKey="co2_saved" 
                    fill="var(--signal-green)" 
                    radius={[4, 4, 0, 0]}
                    maxBarSize={16}
                    name="CO2 Saved (kg)"
                  />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <ResponsiveContainer>
                <AreaChart data={weeklyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="gradFixed" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#E63946" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#E63946" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="gradSmart" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--signal-green)" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="var(--signal-green)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis 
                    dataKey="day" 
                    stroke="var(--text-muted)" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                  />
                  <YAxis 
                    stroke="var(--text-muted)" 
                    fontSize={10} 
                    tickLine={false} 
                    axisLine={false}
                    unit="s"
                  />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ stroke: 'var(--border)' }} />
                  <Area
                    type="monotone"
                    dataKey="fixed"
                    stroke="#E63946"
                    strokeWidth={2}
                    fill="url(#gradFixed)"
                    name="Fixed Timer (s)"
                    dot={false}
                  />
                  <Area
                    type="monotone"
                    dataKey="smart"
                    stroke="var(--signal-green)"
                    strokeWidth={2}
                    fill="url(#gradSmart)"
                    name="TrafficSense (s)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Chart legend */}
          <div className="chart-legend" style={{ display: 'flex', gap: '16px', marginTop: '8px' }}>
            {activeChart === 'volume' ? (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--accent-primary)', display: 'inline-block' }} />
                  Vehicle Volume
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--signal-green)', display: 'inline-block' }} />
                  CO2 Saved (kg)
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span style={{ width: '10px', height: '2px', background: '#E63946', display: 'inline-block' }} />
                  Fixed Timer avg wait
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                  <span style={{ width: '10px', height: '2px', background: 'var(--signal-green)', display: 'inline-block' }} />
                  TrafficSense avg wait
                </div>
              </>
            )}
          </div>
        </div>
      </motion.div>
    </section>
  );
}
