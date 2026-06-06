import { TrafficProvider } from './context/TrafficContext';
import Header from './components/Header/Header';
import Hero from './components/Hero/Hero';
import ExecutiveStats from './components/ExecutiveStats/ExecutiveStats';
import ModeSelector from './components/ModeSelector/ModeSelector';
import IntersectionSimulator from './components/IntersectionSimulator/IntersectionSimulator';
import LiveDashboard from './components/LiveDashboard/LiveDashboard';
import ComparisonPanel from './components/ComparisonPanel/ComparisonPanel';
import TrafficMap from './components/TrafficMap/TrafficMap';
import AIInsights from './components/AIInsights/AIInsights';
import SmartFeatures from './components/SmartFeatures/SmartFeatures';
import AnalyticsPreview from './components/AnalyticsPreview/AnalyticsPreview';
import Testimonials from './components/Testimonials/Testimonials';
import CTA from './components/CTA/CTA';
import './styles/global.css';
import './styles/animations.css';
import './App.css';

export default function App() {
  return (
    <TrafficProvider>
      <div className="app-root">
        <Header />
        
        <Hero />

        {/* Executive Overview — Hackathon WOW Factor */}
        <ExecutiveStats />

        <main className="app-main">
          {/* Live Traffic Visualization Section */}
          <section className="landing-section live-traffic-section" id="live-traffic-visualization" style={{ scrollMarginTop: '80px' }}>
            <div className="section-intro">
              <span className="section-tag">Interactive Controller</span>
              <h2 className="section-title">Live 3D Intersection Simulator</h2>
              <p className="section-desc">
                Grab to rotate the canvas in 3D. Switch controller modes to compare static cycle timing with dynamic, real-time AI density optimization.
              </p>
            </div>

            <ModeSelector />

            <div className="app-layout">
              {/* Left column — Intersection (spans 2 rows on desktop) */}
              <div className="panel-intersection">
                <IntersectionSimulator />
              </div>

              {/* Right top — Live Dashboard */}
              <div className="panel-dashboard">
                <LiveDashboard />
              </div>

              {/* Right bottom — Comparison */}
              <div className="panel-comparison">
                <ComparisonPanel />
              </div>
            </div>
          </section>

          {/* AI City Traffic Map Section */}
          <TrafficMap />

          {/* AI Predictive Insights Section */}
          <AIInsights />


          {/* Core Platform Smart Features Section */}
          <SmartFeatures />

          {/* Analytics Reporting Section */}
          <AnalyticsPreview />

          {/* Testimonials and Customer Success Section */}
          <Testimonials />

          {/* Request Demo call to action */}
          <CTA />
        </main>

        <footer className="app-footer">
          <div className="footer-branding">
            <div className="brand-icon" style={{ width: '20px', height: '20px' }}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="12" cy="6" r="3" fill="#E63946" />
                <circle cx="12" cy="12" r="3" fill="#FF9F1C" />
                <circle cx="12" cy="18" r="3" fill="#2A9D8F" />
                <rect x="10" y="2" width="4" height="20" rx="2" fill="none" stroke="rgba(255,159,28,0.3)" strokeWidth="1.5" />
              </svg>
            </div>
            <span>TrafficSense</span>
          </div>

          <div className="footer-links">
            <span>HackAarambh 2026</span>
            <span className="footer-sep">·</span>
            <span>Swarrnim Institute of Technology</span>
            <span className="footer-sep">·</span>
            <span>OpenCV + FastAPI + React + Gemini AI + Google Maps</span>
          </div>

          <div className="footer-copyright">
            © {new Date().getFullYear()} TrafficSense. All rights reserved.
          </div>
        </footer>
      </div>
    </TrafficProvider>
  );
}

