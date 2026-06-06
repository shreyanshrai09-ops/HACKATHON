import { useState, useEffect, useRef, useCallback } from 'react';
import { MOCK_MODE, MOCK_UPDATE_MS } from '../utils/constants';
import { generateMockState } from '../utils/mockData';

const WS_URL = 'ws://localhost:8000/ws/live';
const MAX_BACKOFF_MS = 10000;

/**
 * useWebSocket — manages WebSocket connection to the TrafficSense backend.
 * Falls back to mock mode when MOCK_MODE = true or connection fails.
 */
export function useWebSocket() {
  const [trafficData, setTrafficData] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState(
    MOCK_MODE ? 'mock' : 'connecting'
  );
  const wsRef = useRef(null);
  const backoffRef = useRef(1000);
  const reconnectTimerRef = useRef(null);
  const mockTimerRef = useRef(null);

  // ── Mock mode ──────────────────────────────────────────────
  const startMockMode = useCallback(() => {
    setConnectionStatus('mock');
    const tick = () => {
      setTrafficData(generateMockState());
    };
    tick(); // immediate first update
    mockTimerRef.current = setInterval(tick, MOCK_UPDATE_MS);
  }, []);

  const stopMock = useCallback(() => {
    if (mockTimerRef.current) {
      clearInterval(mockTimerRef.current);
      mockTimerRef.current = null;
    }
  }, []);

  // ── WebSocket mode ─────────────────────────────────────────
  const connect = useCallback(() => {
    if (MOCK_MODE) return;

    try {
      const ws = new WebSocket(WS_URL);
      wsRef.current = ws;

      ws.onopen = () => {
        setConnectionStatus('connected');
        backoffRef.current = 1000; // reset backoff
      };

      ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          setTrafficData(data);
        } catch (e) {
          console.warn('TrafficSense WS: invalid JSON', e);
        }
      };

      ws.onerror = () => {
        setConnectionStatus('disconnected');
      };

      ws.onclose = () => {
        setConnectionStatus('reconnecting');
        // Exponential backoff reconnect
        reconnectTimerRef.current = setTimeout(() => {
          backoffRef.current = Math.min(backoffRef.current * 2, MAX_BACKOFF_MS);
          connect();
        }, backoffRef.current);
      };
    } catch (e) {
      setConnectionStatus('disconnected');
      // Fall through to mock if backend unreachable
      startMockMode();
    }
  }, [startMockMode]);

  useEffect(() => {
    if (MOCK_MODE) {
      startMockMode();
    } else {
      connect();
    }

    return () => {
      stopMock();
      if (reconnectTimerRef.current) clearTimeout(reconnectTimerRef.current);
      if (wsRef.current) wsRef.current.close();
    };
  }, [connect, startMockMode, stopMock]);

  const disconnect = useCallback(() => {
    if (wsRef.current) wsRef.current.close();
    stopMock();
    setConnectionStatus('disconnected');
  }, [stopMock]);

  return {
    trafficData,
    connectionStatus,
    isConnected: connectionStatus === 'connected' || connectionStatus === 'mock',
    isMock: connectionStatus === 'mock',
    disconnect,
    reconnect: connect,
  };
}
