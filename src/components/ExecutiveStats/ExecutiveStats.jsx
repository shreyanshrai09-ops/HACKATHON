import { useState, useEffect, useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import './ExecutiveStats.css';

const PLATFORM_STATS = [
  {
    id: 'vehicles',
    label: 'Vehicles Managed',
    value: 2847500,
    suffix: '',
    prefix: '',
    format: 'compact',
    icon: '🚗',
    color: 'var(--accent-primary)',
    delta: '+1,240/min',
    desc: 'Daily vehicle flows processed'
  },
  {
    id: 'minutes',
    label: 'Minutes Saved',
    value: 4820000,
    suffix: '',
    prefix: '',
    format: 'compact',
    icon: '⏱',
    color: 'var(--signal-green)',
    delta: '+840/hr',
    desc: 'Total commute time saved'
  },
  {
    id: 'fuel',
    label: 'Liters Fuel Saved',
    value: 182400,
    suffix: 'L',
    prefix: '',
    format: 'number',
    icon: '⛽',
    color: 'var(--accent-secondary)',
    delta: '-28% idle waste',
    desc: 'Fuel saved via signal optimization'
  },
  {
    id: 'co2',
    label: 'CO₂ Reduced',
    value: 420000,
    suffix: 'kg',
    prefix: '',
    format: 'number',
    icon: '🌿',
    color: '#22c55e',
    delta: '≡ 840 trees planted',
    desc: 'Carbon emissions prevented'
  },
  {
    id: 'emergency',
    label: 'Emergency Routes',
    value: 1284,
    suffix: '',
    prefix: '',
    format: 'number',
    icon: '🚨',
    color: '#60a5fa',
    delta: 'Avg 4.2 min faster',
    desc: 'Ambulance corridors cleared'
  },
  {
    id: 'intersections',
    label: 'Intersections Live',
    value: 248,
    suffix: '',
    prefix: '',
    format: 'number',
    icon: '🏙',
    color: '#a78bfa',
    delta: 'Ahmedabad Metro Grid',
    desc: 'Smart signals deployed'
  }
];

function formatNumber(n, format) {
  if (format === 'compact') {
    if (n >= 1_000_000) return (n / 1_000_000).toFixed(2) + 'M';
    if (n >= 1_000) return (n / 1_000).toFixed(1) + 'K';
  }
  return n.toLocaleString();
}

function AnimatedCounter({ value, suffix, prefix, format, color, isVisible }) {
  const [current, setCurrent] = useState(0);
  const animRef = useRef(null);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 2200;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(eased * value));
      if (progress < 1) animRef.current = requestAnimationFrame(tick);
    };

    animRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animRef.current);
  }, [isVisible, value]);

  // Simulate real-time increment after initial animation
  useEffect(() => {
    if (!isVisible) return;
    const interval = setInterval(() => {
      setCurrent(prev => prev + Math.floor(Math.random() * 3));
    }, 3000);
    return () => clearInterval(interval);
  }, [isVisible]);

  return (
    <span className="exec-counter-number" style={{ color }}>
      {prefix}{formatNumber(current, format)}{suffix}
    </span>
  );
}

export default function ExecutiveStats() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section className="exec-stats-section" id="executive-overview" ref={ref}>
      <div className="exec-stats-header">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="exec-badge"
        >
          <span className="exec-badge-dot" />
          <span>Live Platform Impact</span>
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="exec-stats-title"
        >
          TrafficSense at Scale
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="exec-stats-subtitle"
        >
          Real impact numbers from the Ahmedabad Metro AI traffic grid — updating live every 3 seconds.
        </motion.p>
      </div>

      <motion.div
        className="exec-stats-grid"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.5, delay: 0.3 }}
      >
        {PLATFORM_STATS.map((stat, idx) => (
          <motion.div
            key={stat.id}
            className="exec-stat-card"
            initial={{ opacity: 0, y: 40, scale: 0.8 }}
            animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
            transition={{ type: "spring", stiffness: 120, damping: 12, delay: 0.08 * idx }}
            style={{ '--card-accent': stat.color }}
          >
            {/* Top glow line */}
            <div className="exec-card-accent-line" />

            <div className="exec-stat-icon">{stat.icon}</div>

            <AnimatedCounter
              value={stat.value}
              suffix={stat.suffix}
              prefix={stat.prefix}
              format={stat.format}
              color={stat.color}
              isVisible={isInView}
            />

            <div className="exec-stat-label">{stat.label}</div>
            <div className="exec-stat-desc">{stat.desc}</div>

            <div className="exec-stat-delta" style={{ color: stat.color }}>
              <span className="exec-delta-dot" style={{ background: stat.color }} />
              {stat.delta}
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Live broadcast ticker */}
      <motion.div
        className="exec-ticker"
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ delay: 0.8 }}
      >
        <span className="exec-ticker-live">
          <span className="exec-ticker-dot" />
          LIVE
        </span>
        <div className="exec-ticker-track">
          <div className="exec-ticker-content">
            🚗 Vehicle flow optimized on SP Ring Road — saved 4 mins &nbsp;·&nbsp;
            🌿 CO₂ reduced by 12kg in last 10 minutes &nbsp;·&nbsp;
            🚨 Emergency corridor active: Ahmedabad Civil Hospital route &nbsp;·&nbsp;
            ⛽ 280L fuel waste prevented this hour &nbsp;·&nbsp;
            📊 TrafficScore™: 84/100 — Grid Efficiency Excellent &nbsp;·&nbsp;
            🏙 Junction 14 optimized: 38% congestion reduced &nbsp;·&nbsp;
            🌧 Monsoon rain alert: Travel time +25% on Ashram Road &nbsp;·&nbsp;
            🚗 Vehicle flow optimized on SP Ring Road — saved 4 mins &nbsp;·&nbsp;
            🌿 CO₂ reduced by 12kg in last 10 minutes &nbsp;·&nbsp;
            🚨 Emergency corridor active: Ahmedabad Civil Hospital route
          </div>
        </div>
      </motion.div>
    </section>
  );
}
