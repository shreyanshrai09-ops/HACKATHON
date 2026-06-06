import { useContext } from 'react';
import { TrafficContext } from './TrafficContext';

/** Hook to consume TrafficContext from anywhere in the tree. */
export function useTraffic() {
  const ctx = useContext(TrafficContext);
  if (!ctx) throw new Error('useTraffic must be used within <TrafficProvider>');
  return ctx;
}
