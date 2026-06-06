import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './GamificationPanel.css';

const ACHIEVEMENTS = [
  {
    id: 'eco_driver',
    icon: '🌿',
    title: 'Eco Driver',
    desc: 'Saved 50+ liters of fuel using Eco route mode',
    progress: 84,
    target: 100,
    unit: 'L',
    current: 84,
    unlocked: false,
    color: '#22c55e',
    badge: 'Green'
  },
  {
    id: 'smart_commuter',
    icon: '🧠',
    title: 'Smart Commuter',
    desc: 'Used AI commute planner 10 times consecutively',
    progress: 100,
    target: 10,
    unit: 'trips',
    current: 10,
    unlocked: true,
    color: 'var(--accent-primary)',
    badge: 'Gold'
  },
  {
    id: 'time_master',
    icon: '⏱',
    title: 'Time Master',
    desc: 'Saved over 200 minutes in a single month',
    progress: 93,
    target: 200,
    unit: 'mins',
    current: 185,
    unlocked: false,
    color: 'var(--accent-secondary)',
    badge: 'Silver'
  },
  {
    id: 'safety_hero',
    icon: '🛡',
    title: 'Safety Hero',
    desc: 'Used Women Safety mode 5+ trips after 9PM',
    progress: 100,
    target: 5,
    unit: 'trips',
    current: 5,
    unlocked: true,
    color: '#60a5fa',
    badge: 'Blue'
  },
  {
    id: 'co2_champion',
    icon: '🌍',
    title: 'CO₂ Champion',
    desc: 'Prevented 100kg+ of carbon emissions total',
    progress: 98,
    target: 100,
    unit: 'kg',
    current: 98.2,
    unlocked: false,
    color: '#34d399',
    badge: 'Green'
  },
  {
    id: 'night_navigator',
    icon: '🌙',
    title: 'Night Navigator',
    desc: 'Completed 3 night trips using Night Travel mode safely',
    progress: 100,
    target: 3,
    unit: 'trips',
    current: 3,
    unlocked: true,
    color: '#a78bfa',
    badge: 'Purple'
  }
];

const USER_STATS = {
  trips_completed: 47,
  minutes_saved: 185,
  fuel_saved_liters: 84,
  money_saved_inr: 3800,
  co2_reduced_kg: 98.2,
  streak_days: 12,
  level: 'Smart Traveler',
  xp: 2840,
  xp_next: 3000
};

export default function GamificationPanel() {
  const [activeView, setActiveView] = useState('achievements');
  const [selectedAch, setSelectedAch] = useState(null);

  const unlockedCount = ACHIEVEMENTS.filter(a => a.unlocked).length;

  return (
    <div className="gamification-container">
      {/* User Level Header */}
      <div className="user-level-header">
        <div className="user-avatar">
          <span className="user-avatar-icon">🏙</span>
          <span className="user-level-badge">{USER_STATS.level}</span>
        </div>

        <div className="user-level-info">
          <div className="user-level-row">
            <span className="user-xp-label">XP: {USER_STATS.xp.toLocaleString()}</span>
            <span className="user-xp-next">{USER_STATS.xp_next.toLocaleString()} to next level</span>
          </div>
          <div className="user-xp-bar">
            <div
              className="user-xp-fill"
              style={{ width: `${(USER_STATS.xp / USER_STATS.xp_next) * 100}%` }}
            />
          </div>
          <div className="user-streak">
            🔥 {USER_STATS.streak_days}-day smart commute streak
          </div>
        </div>
      </div>

      {/* View Toggle */}
      <div className="gami-view-toggle">
        {['achievements', 'impact'].map(v => (
          <button
            key={v}
            onClick={() => setActiveView(v)}
            className={`gami-view-btn ${activeView === v ? 'active' : ''}`}
          >
            {v === 'achievements' ? `🏅 Achievements (${unlockedCount}/${ACHIEVEMENTS.length})` : '📊 My Impact'}
          </button>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {activeView === 'achievements' && (
          <motion.div
            key="achievements"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="achievements-grid"
          >
            {ACHIEVEMENTS.map((ach) => (
              <motion.div
                key={ach.id}
                className={`achievement-card ${ach.unlocked ? 'unlocked' : 'locked'}`}
                style={{ '--ach-color': ach.color }}
                onClick={() => setSelectedAch(selectedAch?.id === ach.id ? null : ach)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="ach-icon-wrapper">
                  <span className="ach-icon">{ach.icon}</span>
                  {ach.unlocked && (
                    <span className="ach-check">✓</span>
                  )}
                </div>

                <div className="ach-info">
                  <div className="ach-title">{ach.title}</div>
                  <div className="ach-desc">{ach.desc}</div>

                  <div className="ach-progress-row">
                    <div className="ach-progress-bar">
                      <div
                        className="ach-progress-fill"
                        style={{
                          width: `${Math.min(ach.progress, 100)}%`,
                          background: ach.color
                        }}
                      />
                    </div>
                    <span className="ach-progress-text" style={{ color: ach.color }}>
                      {ach.current}/{ach.target} {ach.unit}
                    </span>
                  </div>
                </div>

                {ach.unlocked && (
                  <span className={`ach-badge-label badge-${ach.badge.toLowerCase()}`}>
                    {ach.badge}
                  </span>
                )}
              </motion.div>
            ))}
          </motion.div>
        )}

        {activeView === 'impact' && (
          <motion.div
            key="impact"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="personal-impact-grid"
          >
            {[
              { icon: '🚗', label: 'Trips Completed', value: USER_STATS.trips_completed, unit: '', color: 'var(--accent-primary)' },
              { icon: '⏱', label: 'Minutes Saved', value: USER_STATS.minutes_saved, unit: ' min', color: 'var(--signal-green)' },
              { icon: '⛽', label: 'Fuel Saved', value: USER_STATS.fuel_saved_liters, unit: 'L', color: 'var(--accent-secondary)' },
              { icon: '💰', label: 'Money Saved', value: `₹${USER_STATS.money_saved_inr.toLocaleString()}`, unit: '', color: '#fbbf24', raw: true },
              { icon: '🌿', label: 'CO₂ Reduced', value: USER_STATS.co2_reduced_kg, unit: 'kg', color: '#22c55e' },
            ].map((item, idx) => (
              <motion.div
                key={idx}
                className="impact-stat-card"
                style={{ '--stat-color': item.color }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.08 }}
              >
                <span className="impact-stat-icon">{item.icon}</span>
                <span className="impact-stat-value" style={{ color: item.color }}>
                  {item.raw ? item.value : `${item.value}${item.unit}`}
                </span>
                <span className="impact-stat-label">{item.label}</span>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
