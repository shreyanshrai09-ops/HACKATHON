import { useTraffic } from '../../context/useTraffic';
import { MODES } from '../../utils/constants';
import './ModeSelector.css';

export default function ModeSelector() {
  const { activeMode, setActiveMode } = useTraffic();

  const options = [
    { value: MODES.FOUR_WAY, label: '4-Way Intersection', icon: '🚦' },
    { value: MODES.THREE_WAY_N, label: '3-Way (T-North)', icon: '📐' },
    { value: MODES.THREE_WAY_S, label: '3-Way (T-South)', icon: '📐' },
    { value: MODES.THREE_WAY_E, label: '3-Way (T-East)', icon: '📐' },
  ];

  return (
    <div className="mode-selector-container">
      <div className="mode-selector-wrapper">
        {options.map((opt) => (
          <button
            key={opt.value}
            className={`mode-selector-btn ${activeMode === opt.value ? 'active' : ''}`}
            onClick={() => setActiveMode(opt.value)}
            id={`mode-btn-${opt.value}`}
          >
            <span className="mode-icon">{opt.icon}</span>
            <span className="mode-label">{opt.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
