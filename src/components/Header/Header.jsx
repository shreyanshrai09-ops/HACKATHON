import { useState, useEffect } from 'react';
import { useTraffic } from '../../context/useTraffic';
import './Header.css';

const STATUS_LABELS = {
  connected:    'Live',
  mock:         'Demo Mode',
  connecting:   'Connecting…',
  reconnecting: 'Reconnecting…',
  disconnected: 'Offline',
};

export default function Header() {
  const { connectionStatus, isMock, trafficData } = useTraffic();
  const [isScrolled, setIsScrolled] = useState(false);

  const activeLane = trafficData?.active_lane ?? '—';
  const emergency = trafficData?.emergency_override ?? false;

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = (e, id) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`header ${isScrolled ? 'scrolled' : ''} ${emergency ? 'has-emergency' : ''}`} id="main-header">
      {emergency && (
        <div className="emergency-banner" role="alert">
          ⚠ EMERGENCY VEHICLE OVERRIDE ACTIVE
        </div>
      )}

      <div className="header-inner">
        {/* Brand */}
        <div className="header-brand" onClick={(e) => handleNavClick(e, 'hero')} style={{ cursor: 'pointer' }}>
          <div className="brand-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="12" cy="6" r="3" fill="#E63946" className="brand-bulb bulb-red" />
              <circle cx="12" cy="12" r="3" fill="#FF9F1C" className="brand-bulb bulb-yellow" />
              <circle cx="12" cy="18" r="3" fill="#2A9D8F" className="brand-bulb bulb-green" />
              <rect x="10" y="2" width="4" height="20" rx="2" fill="none" stroke="rgba(255,159,28,0.3)" strokeWidth="1.5" />
            </svg>
          </div>
          <div>
            <h1 className="brand-name">TrafficSense</h1>
            <p className="brand-tagline">AI Smart Controller</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="header-nav">
          <a href="#hero" onClick={(e) => handleNavClick(e, 'hero')} className="nav-link">Home</a>
          <a href="#live-traffic-visualization" onClick={(e) => handleNavClick(e, 'live-traffic-visualization')} className="nav-link">Live Grid</a>
          <a href="#live-maps-grid" onClick={(e) => handleNavClick(e, 'live-maps-grid')} className="nav-link">Traffic Map</a>
          <a href="#ai-insights" onClick={(e) => handleNavClick(e, 'ai-insights')} className="nav-link">Insights</a>
          <a href="#smart-features" onClick={(e) => handleNavClick(e, 'smart-features')} className="nav-link">Features</a>
          <a href="#analytics-preview" onClick={(e) => handleNavClick(e, 'analytics-preview')} className="nav-link">Analytics</a>
          <a href="#testimonials" onClick={(e) => handleNavClick(e, 'testimonials')} className="nav-link">Reviews</a>
        </nav>

        {/* Center stats - visible only on larger viewports */}
        <div className="header-stats">
          <div className="header-stat">
            <span key={trafficData?.session_vehicles_cleared ?? 0} className="header-stat-value text-mono pop-animate">
              {trafficData?.session_vehicles_cleared ?? 0}
            </span>
            <span className="header-stat-label">Cleared</span>
          </div>
          <div className="header-stat-divider" />
          <div className="header-stat">
            <span key={activeLane} className={`header-stat-value text-mono lane-badge lane-${activeLane?.toLowerCase()} pop-animate`}>
              {activeLane}
            </span>
            <span className="header-stat-label">Active Lane</span>
          </div>
        </div>

        {/* Connection status */}
        <div className="header-status">
          <div className={`live-dot ${connectionStatus === 'connected' || connectionStatus === 'mock' ? '' : connectionStatus === 'connecting' || connectionStatus === 'reconnecting' ? 'connecting' : 'offline'}`} />
          <span className="status-label">{STATUS_LABELS[connectionStatus] ?? connectionStatus}</span>
          {isMock && (
            <span className="mock-badge">DEMO</span>
          )}
        </div>
      </div>
    </header>
  );
}

