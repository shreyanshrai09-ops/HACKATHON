import { useEffect, useRef, useState } from 'react';

/**
 * ImprovementBadge — the headline number judges remember.
 * Animates count-up whenever value changes significantly.
 */
export default function ImprovementBadge({ improvement, tsCleared, fixedCleared }) {
  const [displayVal, setDisplayVal] = useState(0);
  const [popping, setPopping] = useState(false);
  const prevValRef = useRef(0);
  const rafRef = useRef(null);

  const numImprovement = parseFloat(improvement) || 0;

  useEffect(() => {
    if (Math.abs(numImprovement - prevValRef.current) < 0.5) return;

    const start = prevValRef.current;
    const end = numImprovement;
    const duration = 800;
    const startTime = performance.now();

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    const animate = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayVal(start + (end - start) * eased);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        prevValRef.current = end;
        setPopping(true);
        setTimeout(() => setPopping(false), 400);
      }
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [numImprovement]);

  const isPositive = numImprovement >= 0;

  if (tsCleared < 5 || fixedCleared < 5) {
    return (
      <div className="improvement-badge warming-up">
        <span>🕐</span>
        <span>Warming up… comparison data populating</span>
      </div>
    );
  }

  return (
    <div
      className={`improvement-badge ${isPositive ? 'positive' : 'negative'} ${popping ? 'popping' : ''}`}
      id="improvement-badge"
      aria-label={`TrafficSense clears ${displayVal.toFixed(1)}% more vehicles than fixed timer`}
    >
      <div className="improvement-icon">{isPositive ? '🚀' : '⚠'}</div>
      <div className="improvement-body">
        <div className="improvement-number">
          {isPositive ? '+' : ''}{displayVal.toFixed(1)}%
        </div>
        <div className="improvement-text">
          more vehicles cleared than fixed timer
        </div>
        <div className="improvement-sub">
          TrafficSense: <strong>{tsCleared}</strong> ·
          Fixed Timer: <strong>{fixedCleared}</strong>
        </div>
      </div>
      {isPositive && (
        <div className="improvement-sparkle">✦</div>
      )}
    </div>
  );
}
