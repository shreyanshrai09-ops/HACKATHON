import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Cell, ResponsiveContainer, LabelList
} from 'recharts';
import { LANE_CONFIG, MODE_LANES } from '../../utils/constants';
import { densityToColor } from '../../utils/densityUtils';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const { lane, density, signal, green_time } = payload[0].payload;
  const color = densityToColor(density);
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-bright)',
      borderRadius: 'var(--radius-md)',
      padding: '10px 14px',
      fontSize: '0.78rem',
    }}>
      <div style={{ color: LANE_CONFIG[lane]?.color, fontWeight: 700, marginBottom: 4 }}>
        {LANE_CONFIG[lane]?.label} Lane
      </div>
      <div style={{ color }}>Density: <strong>{density}</strong></div>
      <div style={{ color: 'var(--text-secondary)' }}>Signal: {signal?.toUpperCase()}</div>
      <div style={{ color: 'var(--text-secondary)' }}>Green Time: {green_time}s</div>
    </div>
  );
};

export default function DensityBarChart({ trafficData, activeMode }) {
  const lanes = trafficData?.lanes ?? {};
  const activeLanes = MODE_LANES[activeMode] ?? ['N', 'S', 'E', 'W'];

  const data = activeLanes.map(lane => ({
    lane,
    label: LANE_CONFIG[lane].label,
    density: lanes[lane]?.density ?? 0,
    signal: lanes[lane]?.signal ?? 'red',
    green_time: lanes[lane]?.green_time ?? 15,
    fill: densityToColor(lanes[lane]?.density ?? 0),
  }));


  return (
    <ResponsiveContainer width="100%" height={180}>
      <BarChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 0 }} barCategoryGap="30%">
        <CartesianGrid
          vertical={false}
          stroke="rgba(82, 115, 77, 0.08)"
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="label"
          tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'Inter' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 100]}
          tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'Inter' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: 'var(--bg-hover)' }} />
        <Bar dataKey="density" radius={[6, 6, 0, 0]} maxBarSize={52} isAnimationActive={true}>
          {data.map((entry, i) => (
            <Cell
              key={i}
              fill={entry.fill}
              opacity={entry.signal === 'green' ? 1 : 0.55}
            />
          ))}
          <LabelList
            dataKey="density"
            position="top"
            style={{ fill: 'var(--text-secondary)', fontSize: 11, fontFamily: 'JetBrains Mono' }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
