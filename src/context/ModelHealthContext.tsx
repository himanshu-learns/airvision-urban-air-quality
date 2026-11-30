import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type HealthCheckPhase = 'loading' | 'connected' | 'disconnected';

export interface HealthApiPayload {
  status: string;
  runtime: string;
  model_status: string;
  model_connected: boolean;
  model_name: string | null;
  expected_features?: string[];
}

export interface ModelHealthState {
  phase: HealthCheckPhase;
  modelConnected: boolean;
  modelStatus: string;
  modelName: string | null;
  runtime: string | null;
  errorMessage: string | null;
  lastCheckedAt: string | null;
  refreshHealth: () => void;
}

const ModelHealthContext = createContext<ModelHealthState | null>(null);

export function ModelHealthProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<HealthCheckPhase>('loading');
  const [modelConnected, setModelConnected] = useState<boolean>(false);
  const [modelStatus, setModelStatus] = useState<string>('CHECKING');
  const [modelName, setModelName] = useState<string | null>(null);
  const [runtime, setRuntime] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastCheckedAt, setLastCheckedAt] = useState<string | null>(null);

  const checkHealth = useCallback(async () => {
    setPhase('loading');
    setErrorMessage(null);

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);

    try {
      const response = await fetch('/api/health', {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      const timestamp = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastCheckedAt(timestamp);

      if (!response.ok) {
        setPhase('disconnected');
        setModelConnected(false);
        setModelStatus('MODEL_NOT_CONNECTED');
        setModelName(null);
        setErrorMessage(`Health check returned HTTP ${response.status}`);
        return;
      }

      const data = (await response.json()) as Partial<HealthApiPayload>;
      const isConnected =
        data.model_connected === true && data.model_status === 'MODEL_CONNECTED';

      setModelConnected(isConnected);
      setModelStatus(
        typeof data.model_status === 'string'
          ? data.model_status
          : isConnected
            ? 'MODEL_CONNECTED'
            : 'MODEL_NOT_CONNECTED',
      );
      setModelName(typeof data.model_name === 'string' ? data.model_name : null);
      setRuntime(typeof data.runtime === 'string' ? data.runtime : null);
      setPhase(isConnected ? 'connected' : 'disconnected');
    } catch (err) {
      clearTimeout(timeoutId);
      const timestamp = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastCheckedAt(timestamp);
      setPhase('disconnected');
      setModelConnected(false);
      setModelStatus('MODEL_NOT_CONNECTED');
      setModelName(null);
      setErrorMessage(
        err instanceof DOMException && err.name === 'AbortError'
          ? 'Health check timed out'
          : 'Unable to reach /api/health',
      );
    }
  }, []);

  useEffect(() => {
    void checkHealth();
  }, [checkHealth]);

  return (
    <ModelHealthContext.Provider
      value={{
        phase,
        modelConnected,
        modelStatus,
        modelName,
        runtime,
        errorMessage,
        lastCheckedAt,
        refreshHealth: () => {
          void checkHealth();
        },
      }}
    >
      {children}
    </ModelHealthContext.Provider>
  );
}

export function useModelHealth(): ModelHealthState {
  const ctx = useContext(ModelHealthContext);
  if (!ctx) {
    throw new Error('useModelHealth must be used inside ModelHealthProvider');
  }
  return ctx;
}
