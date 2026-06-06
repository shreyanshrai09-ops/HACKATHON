import { motion } from 'framer-motion';
import './Hero.css';

export default function Hero() {
  const scrollToDemo = () => {
    const demoSection = document.getElementById('live-traffic-visualization');
    if (demoSection) {
      demoSection.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section className="hero-section" id="hero">
      {/* Immersive Animated City Road Background */}
      <div className="hero-road-background">
        <svg className="city-grid-svg" viewBox="0 0 1000 600" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Main roads */}
          <path d="M0 100 Q 300 120 500 300 T 1000 450" className="road-path" />
          <path d="M100 0 Q 350 200 500 300 T 900 600" className="road-path" />
          <path d="M0 500 Q 400 450 500 300 T 1000 150" className="road-path" />
          <path d="M900 0 Q 600 250 500 300 T 100 600" className="road-path" />
          <path d="M500 0 V 600" className="road-path" />
          <path d="M0 300 H 1000" className="road-path" />

          {/* Animated flowing traffic particles */}
          <path d="M0 100 Q 300 120 500 300 T 1000 450" className="traffic-flow lane-1" />
          <path d="M100 0 Q 350 200 500 300 T 900 600" className="traffic-flow lane-2" />
          <path d="M0 500 Q 400 450 500 300 T 1000 150" className="traffic-flow lane-3" />
          <path d="M900 0 Q 600 250 500 300 T 100 600" className="traffic-flow lane-4" />
          <path d="M500 0 V 600" className="traffic-flow lane-5" />
          <path d="M0 300 H 1000" className="traffic-flow lane-6" />

          {/* Glowing junction dot */}
          <circle cx="500" cy="300" r="8" className="junction-core" />
          <circle cx="500" cy="300" r="24" className="junction-glow" />
        </svg>

        {/* Ambient street light reflection overlay */}
        <div className="rain-slick-overlay" />
        <div className="ambient-orange-glow" />
      </div>

      <div className="hero-content">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hero-badge"
        >
          <span className="badge-dot" />
          <span className="badge-text">AI Smart Mobility Platform • 20 Features</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="hero-title"
        >
          Smarter Roads.<br />
          <span className="gradient-text">Faster Cities.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className="hero-subtitle"
        >
          AI-powered smart mobility for cities, citizens, emergency services, and municipalities.
          Route intelligence, emergency corridors, parking, weather impact, and pollution analytics — all in one platform.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="hero-actions"
        >
          <button className="btn btn-primary" onClick={scrollToDemo}>
            Get Started
            <svg className="btn-arrow" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M5 12H19M19 12L12 5M19 12L12 19" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          <button className="btn btn-secondary" onClick={scrollToDemo}>
            View Live Demo
          </button>
        </motion.div>
      </div>

      {/* Futuristic floating AI cards preview */}
      <div className="hero-floating-hud">
        <motion.div 
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="floating-hud-card"
        >
          <div className="hud-header">
            <span className="hud-title">Flow Rate</span>
            <span className="hud-badge">Optimum</span>
          </div>
          <div className="hud-value">+24%</div>
          <div className="hud-desc">Average speed improvement</div>
        </motion.div>
        
        <motion.div 
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="floating-hud-card hud-right"
        >
          <div className="hud-header">
            <span className="hud-title">Incident Alert</span>
            <span className="hud-badge danger">Alert</span>
          </div>
          <div className="hud-value">98.2%</div>
          <div className="hud-desc">Predictive incident accuracy</div>
        </motion.div>
      </div>

      <div className="hero-scroll-indicator" onClick={scrollToDemo}>
        <span className="scroll-mouse">
          <span className="scroll-wheel" />
        </span>
        <span className="scroll-label">Scroll to Explore</span>
      </div>
    </section>
  );
}
