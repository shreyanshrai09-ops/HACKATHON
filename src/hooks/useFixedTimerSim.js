import { useState, useEffect, useRef } from 'react';
import { FIXED_TIMER_DURATION } from '../utils/constants';
import { estimateVehiclesCleared } from '../utils/densityUtils';

/**
 * useFixedTimerSim — simulates a fixed 60-second rotating timer
 * running on the same density data as TrafficSense.
 *
 * This represents the "old system" to compare against.
 * Lane order: rotating through active lanes (e.g. N → E → S → W, or N → E → W, or N → S).
 */
export function useFixedTimerSim(trafficData, activeLanes = ['N', 'E', 'S', 'W']) {
  const [fixedState, setFixedState] = useState(() => ({
    activeLane: activeLanes[0] || 'N',
    timeRemaining: FIXED_TIMER_DURATION,
    vehiclesCleared: 0,
    avgWaitTime: 85,
    cyclesCompleted: 0,
    laneOrder: activeLanes,
  }));

  const timerRef = useRef(null);
  const fixedStateRef = useRef(fixedState);
  const trafficDataRef = useRef(trafficData);
  const totalClearedRef = useRef(0);
  const waitAccumRef = useRef(0);
  const waitCountRef = useRef(0);

  // Keep refs in sync
  useEffect(() => { fixedStateRef.current = fixedState; }, [fixedState]);
  useEffect(() => { trafficDataRef.current = trafficData; }, [trafficData]);

  // Handle activeLanes changes dynamically if they happen
  useEffect(() => {
    setFixedState(prev => {
      // Check if laneOrder is already equal to activeLanes to avoid resetting state
      if (JSON.stringify(prev.laneOrder) === JSON.stringify(activeLanes)) return prev;
      return {
        activeLane: activeLanes[0] || 'N',
        timeRemaining: FIXED_TIMER_DURATION,
        vehiclesCleared: 0,
        avgWaitTime: 85,
        cyclesCompleted: 0,
        laneOrder: activeLanes,
      };
    });
    totalClearedRef.current = 0;
    waitAccumRef.current = 0;
    waitCountRef.current = 0;
  }, [activeLanes]);

  useEffect(() => {
    if (!trafficData) return;

    timerRef.current = setInterval(() => {
      setFixedState(prev => {
        const newTimeRemaining = prev.timeRemaining - 1;

        if (newTimeRemaining <= 0) {
          // Advance to next lane in rotation
          const currentIdx = prev.laneOrder.indexOf(prev.activeLane);
          const nextIdx = (currentIdx + 1) % prev.laneOrder.length;
          const nextLane = prev.laneOrder[nextIdx];

          // Compute vehicles cleared in this green phase using fixed timer
          const currentData = trafficDataRef.current;
          const density = currentData?.lanes?.[prev.activeLane]?.density ?? 50;
          const cleared = estimateVehiclesCleared(density, FIXED_TIMER_DURATION);
          totalClearedRef.current += cleared;

          // Approximate wait time: other lanes waited the full 60s
          prev.laneOrder.forEach(lane => {
            if (lane !== prev.activeLane) {
              waitAccumRef.current += FIXED_TIMER_DURATION;
              waitCountRef.current += 1;
            }
          });
          const avgWait = waitCountRef.current > 0
            ? Math.round(waitAccumRef.current / waitCountRef.current)
            : 85;

          return {
            ...prev,
            activeLane: nextLane,
            timeRemaining: FIXED_TIMER_DURATION,
            vehiclesCleared: totalClearedRef.current,
            avgWaitTime: Math.min(avgWait, 120),
            cyclesCompleted: nextIdx === 0 ? prev.cyclesCompleted + 1 : prev.cyclesCompleted,
          };
        }

        return { ...prev, timeRemaining: newTimeRemaining };
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [!!trafficData]); // only re-start when data first arrives

  return fixedState;
}

