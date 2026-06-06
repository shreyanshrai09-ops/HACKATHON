import { motion } from 'framer-motion';
import './Testimonials.css';

const testimonials = [
  {
    quote: "TrafficSense has transformed our downtown grid. We saw a 24% reduction in peak-hour vehicle idle times in the first month of deployment.",
    author: "Elena Rostova",
    role: "Director of Smart Mobility",
    location: "Stockholm Department of Transit"
  },
  {
    quote: "The congestion forecasts are incredibly accurate. We adjust public transit paths dynamically, saving thousands of commuter hours weekly.",
    author: "Marcus Chen",
    role: "Urban Planning Architect",
    location: "Singapore Land Transport Authority"
  },
  {
    quote: "The emergency strobe override clears lanes in seconds. Our ambulance response times dropped by an average of 3.2 minutes. It saves lives.",
    author: "Chief Sarah Jenkins",
    role: "Emergency Response Coordinator",
    location: "Austin First Responder Alliance"
  }
];

export default function Testimonials() {
  return (
    <section className="landing-section testimonials-section" id="testimonials">
      <div className="section-intro">
        <span className="section-tag">Case Studies</span>
        <h2 className="section-title">Trusted By Progressive Cities</h2>
        <p className="section-desc">
          Hear how urban planners, transit directors, and first responders are building responsive municipal transit nets.
        </p>
      </div>

      <div className="testimonials-carousel-wrapper">
        <motion.div 
          className="testimonials-carousel"
          initial={{ opacity: 0, scale: 0.85, y: 40 }}
          whileInView={{ opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ type: "spring", stiffness: 100, damping: 14 }}
        >
          {testimonials.map((t, idx) => (
            <div key={idx} className="testimonial-card card">
              <div className="quote-mark">“</div>
              <p className="testimonial-quote">{t.quote}</p>
              <div className="testimonial-footer">
                <div>
                  <h4 className="testimonial-author">{t.author}</h4>
                  <p className="testimonial-role">{t.role}</p>
                  <p className="testimonial-location">{t.location}</p>
                </div>
              </div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
