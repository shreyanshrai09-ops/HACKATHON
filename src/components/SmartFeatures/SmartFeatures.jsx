import { motion } from 'framer-motion';
import { 
  Activity, Brain, AlertTriangle, Navigation, BarChart3, LayoutDashboard,
  MapPin, Shield, Leaf, CloudRain, Car, Moon, Zap, Users, Globe, Radio,
  Smartphone, Truck, Video, Thermometer, Wifi, Lock, Cpu, Database
} from 'lucide-react';
import './SmartFeatures.css';

const features = [
  {
    title: "Real-Time Monitoring",
    icon: Activity,
    desc: "Processes segment occupancy and live flow rates from camera feeds with sub-second processing delay.",
    tag: "Live",
    color: "var(--signal-green)"
  },
  {
    title: "AI Route Intelligence",
    icon: Brain,
    desc: "Fastest, Eco-Friendly, Women Safety, and Night Travel route modes powered by dynamic density scoring.",
    tag: "AI",
    color: "var(--accent-primary)"
  },
  {
    title: "Emergency Green Corridor",
    icon: AlertTriangle,
    desc: "Instantly clears path corridors for ambulances and emergency fleets with neon-blue visual overlays.",
    tag: "Priority",
    color: "var(--signal-red)"
  },
  {
    title: "AI Commute Planner",
    icon: Navigation,
    desc: "Recommends optimal departure times using traffic forecasts, weather impact, and user-defined meeting schedules.",
    tag: "Smart",
    color: "var(--accent-secondary)"
  },
  {
    title: "Parking Assistant",
    icon: Car,
    desc: "Locates nearby parking facilities ranked by proximity, cost, and live occupancy readings.",
    tag: "Live",
    color: "var(--signal-green)"
  },
  {
    title: "Weather Impact System",
    icon: CloudRain,
    desc: "Integrates OpenWeather API to predict monsoon slowdowns, flood risk assessments, and brake friction alerts.",
    tag: "Weather",
    color: "#60a5fa"
  },
  {
    title: "Women Safety Mode",
    icon: Shield,
    desc: "Routes via high-lux, CCTV-monitored corridors near police stations with a real-time safety score display.",
    tag: "Safety",
    color: "var(--signal-green)"
  },
  {
    title: "Night Travel Mode",
    icon: Moon,
    desc: "Prioritizes well-lit expressways, 24×7 fuel stations, and active emergency service coverage for night commutes.",
    tag: "Night",
    color: "#818cf8"
  },
  {
    title: "Pollution Analytics",
    icon: Leaf,
    desc: "Tracks daily, weekly, and monthly CO2 emissions, fuel waste, and idling impact reduction due to smart signals.",
    tag: "Eco",
    color: "var(--signal-green)"
  },
  {
    title: "Incident Detection Center",
    icon: Radio,
    desc: "Lists roadblocks, accidents, and diversions with severity badges, delay estimates, and bypass recommendations.",
    tag: "Alerts",
    color: "var(--signal-red)"
  },
  {
    title: "Digital Twin Simulation",
    icon: Globe,
    desc: "Real-time interactive city simulation showing moving vehicles, signal states, density changes, and live traffic flows.",
    tag: "3D",
    color: "#00d2ff"
  },
  {
    title: "AI Chat Assistant",
    icon: Zap,
    desc: "Ask natural language questions like 'Why is traffic high here?' and get Gemini AI-powered intelligent responses.",
    tag: "Gemini",
    color: "var(--accent-secondary)"
  },
  {
    title: "Mobile Integration",
    icon: Smartphone,
    desc: "Seamless synchronization with mobile devices for turn-by-turn navigation and personalized traffic alerts.",
    tag: "Mobile",
    color: "#f59e0b"
  },
  {
    title: "Logistics Optimizer",
    icon: Truck,
    desc: "Optimized route planning for freight and delivery fleets to minimize road congestion and fuel overheads.",
    tag: "Logistics",
    color: "#a855f7"
  },
  {
    title: "AI Surveillance Hub",
    icon: Video,
    desc: "Analyzes CCTV feeds to detect traffic violations, unauthorized parking, and dangerous driving behaviors.",
    tag: "Security",
    color: "#ef4444"
  },
  {
    title: "Heatmap Visualization",
    icon: Thermometer,
    desc: "Dynamic visualization of traffic density hotspots across the city grid over different time intervals.",
    tag: "Analytics",
    color: "#ec4899"
  },
  {
    title: "Connectivity Analytics",
    icon: Wifi,
    desc: "Monitors signal health of IoT sensors, smart traffic lights, and communication nodes across city blocks.",
    tag: "IoT",
    color: "#06b6d4"
  },
  {
    title: "Access Control",
    icon: Lock,
    desc: "Manages restricted zones and entry points with automated bollard integration for pedestrian-only areas.",
    tag: "Traffic",
    color: "#6b7280"
  },
  {
    title: "Predictive Maintenance",
    icon: Cpu,
    desc: "AI identifies degradation in traffic hardware, predicting maintenance needs before system failures occur.",
    tag: "Ops",
    color: "#3b82f6"
  },
  {
    title: "Data Warehouse",
    icon: Database,
    desc: "Centralized repository for historical traffic trends to aid city planning and long-term infrastructure scaling.",
    tag: "Insight",
    color: "#8b5cf6"
  }
];

export default function SmartFeatures() {
  const containerVariants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, scale: 0.82, y: 35 },
    visible: { 
      opacity: 1, 
      scale: 1,
      y: 0,
      transition: { type: "spring", stiffness: 120, damping: 14 }
    }
  };

  return (
    <section className="landing-section smart-features-section" id="smart-features">
      <div className="section-intro">
        <span className="section-tag">Smart Mobility Platform</span>
        <h2 className="section-title">20 AI-Powered City Features</h2>
        <p className="section-desc">
          A complete Smart City ecosystem — from adaptive signal control and AI routing, to emergency corridors, parking finders, weather alerts, digital twin simulations, and a Gemini-powered traffic assistant.
        </p>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        className="features-grid"
      >
        {features.map((feat, idx) => {
          const IconComponent = feat.icon;
          return (
            <motion.div 
              key={idx}
              variants={itemVariants}
              className="feature-card card"
            >
              <div className="feature-card-top">
                <div className="feature-icon-wrapper" style={{ '--feat-color': feat.color }}>
                  <IconComponent className="feature-icon" />
                </div>
                <span 
                  className="feature-tag"
                  style={{ color: feat.color, borderColor: `${feat.color}33`, background: `${feat.color}0d` }}
                >
                  {feat.tag}
                </span>
              </div>
              <h3 className="feature-card-title">{feat.title}</h3>
              <p className="feature-card-desc">{feat.desc}</p>
              
              {/* Subtle glass reflection effect */}
              <div className="feature-card-highlight" />
            </motion.div>
          );
        })}
      </motion.div>
    </section>
  );
}
