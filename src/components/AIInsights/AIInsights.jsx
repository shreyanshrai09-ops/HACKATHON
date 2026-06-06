import { motion } from 'framer-motion';
import './AIInsights.css';

const insights = [
  {
    title: "Accident Prediction",
    icon: "⚠",
    metric: "94% Accuracy",
    desc: "ML models predict high-risk zones based on weather, historical collisions, and real-time brake-check patterns.",
    tag: "High Alert",
    tagColor: "var(--signal-red)"
  },
  {
    title: "Congestion Forecast",
    icon: "📈",
    metric: "30-Min Outlook",
    desc: "Predictive queues calculate bottle-necks 30 minutes in advance, enabling early signal-cycle dampening.",
    tag: "Proactive",
    tagColor: "var(--accent-primary)"
  },
  {
    title: "Route Optimization",
    icon: "🗺",
    metric: "Global Routing",
    desc: "Dynamic signal adjustments coordinate green waves across adjacent intersections, reducing average gridlocks.",
    tag: "Active",
    tagColor: "var(--signal-green)"
  },
  {
    title: "Traffic Trends",
    icon: "📊",
    metric: "Weekly Report",
    desc: "Aggregates peak-hour flows and detects demand shifts to automate long-term schedule changes.",
    tag: "Analytics",
    tagColor: "var(--accent-secondary)"
  }
];

export default function AIInsights() {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
    }
  };

  return (
    <section className="landing-section ai-insights-section" id="ai-insights">
      <div className="section-intro">
        <span className="section-tag">AI Intelligence</span>
        <h2 className="section-title">Predictive Incident & Flow Intelligence</h2>
        <p className="section-desc">
          Using advanced neural networks, TrafficSense predicts congestion hotspots and resolves incidents before they propagate through the city grid.
        </p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="insights-grid"
      >
        {insights.map((ins, idx) => (
          <motion.div 
            key={idx}
            variants={cardVariants}
            className="insight-card card"
          >
            <div className="card-top">
              <span className="card-icon">{ins.icon}</span>
              <span className="card-badge" style={{ color: ins.tagColor, borderColor: `${ins.tagColor}33`, background: `${ins.tagColor}08` }}>
                {ins.tag}
              </span>
            </div>
            <h3 className="card-title">{ins.title}</h3>
            <div className="card-metric text-mono">{ins.metric}</div>
            <p className="card-desc">{ins.desc}</p>
            
            {/* Visual rain-reflection line overlay */}
            <div className="card-glow-overlay" style={{ '--glow-color': ins.tagColor }} />
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
