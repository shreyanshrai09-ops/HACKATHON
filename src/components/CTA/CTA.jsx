import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, Mail } from 'lucide-react';
import './CTA.css';

export default function CTA() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  return (
    <section className="landing-section cta-section" id="cta">
      <div className="cta-container">
        {/* Glow effect background */}
        <div className="cta-glow-bg" />
        <div className="cta-grid-overlay" />

        <div className="cta-content">
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 12 }}
            className="cta-badge"
          >
            <Sparkles className="badge-icon" size={12} />
            <span>Request Enterprise Access</span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 13, delay: 0.1 }}
            className="cta-title"
          >
            Ready to Optimize Your City's Flow?
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, scale: 0.9, y: 15 }}
            whileInView={{ opacity: 1, scale: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ type: "spring", stiffness: 100, damping: 14, delay: 0.2 }}
            className="cta-desc"
          >
            Join forward-thinking municipal planners leveraging AI to create safer, faster, and greener road networks. Schedule a live custom demo with our urban mobility experts.
          </motion.p>

          {!submitted ? (
            <motion.form
              onSubmit={handleSubmit}
              initial={{ opacity: 0, scale: 0.9, y: 15 }}
              whileInView={{ opacity: 1, scale: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ type: "spring", stiffness: 100, damping: 14, delay: 0.3 }}
              className="cta-form"
            >
              <div className="cta-input-wrapper">
                <Mail className="input-mail-icon" size={18} />
                <input
                  type="email"
                  required
                  placeholder="Enter your municipal email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="cta-input"
                />
              </div>
              <button type="submit" className="btn btn-cta">
                <span>Request Demo</span>
                <ArrowRight size={16} className="btn-arrow" />
              </button>
            </motion.form>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="cta-success-message"
            >
              <div className="success-icon-wrapper">✓</div>
              <div>
                <h4 className="success-title">Demo Request Received</h4>
                <p className="success-desc">Our smart transit consultants will contact you at <strong>{email}</strong> shortly.</p>
              </div>
            </motion.div>
          )}

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="cta-meta"
          >
            <span>No obligations</span>
            <span className="meta-dot">•</span>
            <span>Custom local feasibility study</span>
            <span className="meta-dot">•</span>
            <span>Integrates with standard camera feeds</span>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
