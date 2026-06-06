import { createContext, useState, useEffect } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';
import { useFixedTimerSim } from '../hooks/useFixedTimerSim';
import { HISTORY_WINDOW, MODE_LANES, MODES } from '../utils/constants';
import { generateMockState } from '../utils/mockData';

export const TrafficContext = createContext(null);

/**
 * TrafficProvider — wraps the entire app and provides:
 *   - trafficData: latest frame for active mode
 *   - connectionStatus / isMock
 *   - fixedTimerState: fixed rotating timer for active mode
 *   - history: rolling history window for active mode
 *   - sessionStats: session stats for active mode
 *   - activeMode / setActiveMode: switcher state
 */
export function TrafficProvider({ children }) {
  const { trafficData, connectionStatus, isConnected, isMock } = useWebSocket();
  const [activeMode, setActiveMode] = useState(MODES.FOUR_WAY);

  const [modesData, setModesData] = useState({
    [MODES.FOUR_WAY]: null,
    [MODES.THREE_WAY_N]: null,
    [MODES.THREE_WAY_S]: null,
    [MODES.THREE_WAY_E]: null,
  });

  const [modesHistory, setModesHistory] = useState({
    [MODES.FOUR_WAY]: [],
    [MODES.THREE_WAY_N]: [],
    [MODES.THREE_WAY_S]: [],
    [MODES.THREE_WAY_E]: [],
  });

  const [modesSessionStats, setModesSessionStats] = useState({
    [MODES.FOUR_WAY]: { startTime: Date.now(), totalCycles: 0, peakDensityLane: null, peakDensity: 0 },
    [MODES.THREE_WAY_N]: { startTime: Date.now(), totalCycles: 0, peakDensityLane: null, peakDensity: 0 },
    [MODES.THREE_WAY_S]: { startTime: Date.now(), totalCycles: 0, peakDensityLane: null, peakDensity: 0 },
    [MODES.THREE_WAY_E]: { startTime: Date.now(), totalCycles: 0, peakDensityLane: null, peakDensity: 0 },
  });

  // Run independent fixed timer simulations for each mode
  const fixedTimerFourWay = useFixedTimerSim(modesData[MODES.FOUR_WAY], MODE_LANES[MODES.FOUR_WAY]);
  const fixedTimerThreeWayN = useFixedTimerSim(modesData[MODES.THREE_WAY_N], MODE_LANES[MODES.THREE_WAY_N]);
  const fixedTimerThreeWayS = useFixedTimerSim(modesData[MODES.THREE_WAY_S], MODE_LANES[MODES.THREE_WAY_S]);
  const fixedTimerThreeWayE = useFixedTimerSim(modesData[MODES.THREE_WAY_E], MODE_LANES[MODES.THREE_WAY_E]);

  const fixedTimerStates = {
    [MODES.FOUR_WAY]: fixedTimerFourWay,
    [MODES.THREE_WAY_N]: fixedTimerThreeWayN,
    [MODES.THREE_WAY_S]: fixedTimerThreeWayS,
    [MODES.THREE_WAY_E]: fixedTimerThreeWayE,
  };

  // Keep all simulations running in sync with the websocket/mock heartbeat
  useEffect(() => {
    if (!trafficData) return;

    // Generate simulated states for 3-way modes to run in parallel
    const data3N = generateMockState(MODES.THREE_WAY_N);
    const data3S = generateMockState(MODES.THREE_WAY_S);
    const data3E = generateMockState(MODES.THREE_WAY_E);

    setModesData({
      [MODES.FOUR_WAY]: trafficData,
      [MODES.THREE_WAY_N]: data3N,
      [MODES.THREE_WAY_S]: data3S,
      [MODES.THREE_WAY_E]: data3E,
    });

    // Update history for all modes
    setModesHistory(prev => {
      const updateHistory = (mode, currentData, lanesList) => {
        if (!currentData) return prev[mode];
        const newEntry = {
          timestamp: currentData.timestamp,
          avgDensity: lanesList.reduce((sum, l) =>
            sum + (currentData.lanes?.[l]?.density ?? 0), 0) / lanesList.length,
          avgWaitTime: lanesList.reduce((sum, l) =>
            sum + (currentData.lanes?.[l]?.wait_time ?? 0), 0) / lanesList.length,
          lanes: lanesList.reduce((acc, l) => ({
            ...acc,
            [l]: currentData.lanes?.[l]?.density ?? 0,
          }), {}),
        };
        const updated = [...prev[mode], newEntry];
        return updated.length > HISTORY_WINDOW
          ? updated.slice(-HISTORY_WINDOW)
          : updated;
      };

      return {
        [MODES.FOUR_WAY]: updateHistory(MODES.FOUR_WAY, trafficData, MODE_LANES[MODES.FOUR_WAY]),
        [MODES.THREE_WAY_N]: updateHistory(MODES.THREE_WAY_N, data3N, MODE_LANES[MODES.THREE_WAY_N]),
        [MODES.THREE_WAY_S]: updateHistory(MODES.THREE_WAY_S, data3S, MODE_LANES[MODES.THREE_WAY_S]),
        [MODES.THREE_WAY_E]: updateHistory(MODES.THREE_WAY_E, data3E, MODE_LANES[MODES.THREE_WAY_E]),
      };
    });

    // Update session stats for all modes
    setModesSessionStats(prev => {
      const updateStats = (mode, currentData, lanesList) => {
        if (!currentData) return prev[mode];
        let peakLane = prev[mode].peakDensityLane;
        let peakDensity = prev[mode].peakDensity;
        lanesList.forEach(lane => {
          const d = currentData.lanes?.[lane]?.density ?? 0;
          if (d > peakDensity) { peakDensity = d; peakLane = lane; }
        });
        return {
          ...prev[mode],
          totalCycles: currentData.current_cycle ?? prev[mode].totalCycles,
          peakDensityLane: peakLane,
          peakDensity,
        };
      };

      return {
        [MODES.FOUR_WAY]: updateStats(MODES.FOUR_WAY, trafficData, MODE_LANES[MODES.FOUR_WAY]),
        [MODES.THREE_WAY_N]: updateStats(MODES.THREE_WAY_N, data3N, MODE_LANES[MODES.THREE_WAY_N]),
        [MODES.THREE_WAY_S]: updateStats(MODES.THREE_WAY_S, data3S, MODE_LANES[MODES.THREE_WAY_S]),
        [MODES.THREE_WAY_E]: updateStats(MODES.THREE_WAY_E, data3E, MODE_LANES[MODES.THREE_WAY_E]),
      };
    });
  }, [trafficData]);

  const value = {
    trafficData: modesData[activeMode],
    connectionStatus,
    isConnected,
    isMock,
    fixedTimerState: fixedTimerStates[activeMode],
    history: modesHistory[activeMode],
    sessionStats: modesSessionStats[activeMode],
    activeMode,
    setActiveMode,
  };

  return (
    <TrafficContext.Provider value={value}>
      {children}
    </TrafficContext.Provider>
  );
}


