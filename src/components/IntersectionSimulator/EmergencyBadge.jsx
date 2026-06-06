export default function EmergencyBadge() {
  return (
    <div
      className="emergency-badge"
      role="alert"
      aria-live="assertive"
      id="emergency-badge"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        padding: '3px 10px',
        borderRadius: 'var(--radius-full)',
        background: 'rgba(239, 68, 68, 0.15)',
        border: '1px solid rgba(239, 68, 68, 0.5)',
        color: '#f87171',
        fontSize: '0.7rem',
        fontWeight: 700,
        letterSpacing: '0.08em',
        animation: 'live-pulse 0.5s ease-in-out infinite',
      }}
    >
      <span style={{ fontSize: '0.9rem' }}>🚨</span>
      EMERGENCY OVERRIDE
    </div>
  );
}
