import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Area, AreaChart
} from 'recharts';
import { BASELINE_WAIT_TIME_SEC } from '../../utils/constants';

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value ?? 0;
  return (
    <div style={{
      background: 'var(--bg-elevated)',
      border: '1px solid var(--border-bright)',
      borderRadius: 'var(--radius-md)',
      padding: '8px 12px',
      fontSize: '0.78rem',
    }}>
      <div style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>{Math.round(val)}s avg wait</div>
      <div style={{ color: 'var(--text-muted)', fontSize: '0.68rem' }}>
        vs {BASELINE_WAIT_TIME_SEC}s fixed timer
      </div>
    </div>
  );
};

export default function WaitTimeLineChart({ history }) {
  const data = history.map((h, i) => ({
    index: i,
    waitTime: Math.round(h.avgWaitTime ?? 0),
  }));

  return (
    <ResponsiveContainer width="100%" height={180}>
      <AreaChart data={data} margin={{ top: 16, right: 8, left: -20, bottom: 0 }}>
        <defs>
          <linearGradient id="waitGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%"  stopColor="var(--accent-primary)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid
          vertical={false}
          stroke="rgba(82, 115, 77, 0.08)"
          strokeDasharray="3 3"
        />
        <XAxis
          dataKey="index"
          tick={false}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          domain={[0, 120]}
          tick={{ fill: 'var(--text-muted)', fontSize: 10, fontFamily: 'Inter' }}
          axisLine={false}
          tickLine={false}
        />
        <Tooltip content={<CustomTooltip />} />

        {/* Baseline reference line */}
        <ReferenceLine
          y={BASELINE_WAIT_TIME_SEC}
          stroke="var(--signal-red)"
          strokeDasharray="5 3"
          label={{
            value: `Fixed: ${BASELINE_WAIT_TIME_SEC}s`,
            fill: 'var(--signal-red)',
            fontSize: 10,
            position: 'insideTopRight',
          }}
        />

        <Area
          type="monotone"
          dataKey="waitTime"
          stroke="var(--accent-primary)"
          strokeWidth={2}
          fill="url(#waitGradient)"
          dot={false}
          activeDot={{ r: 4, fill: 'var(--accent-secondary)', strokeWidth: 0 }}
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}
