import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { useModelHealth } from '../context/ModelHealthContext';

interface ModelStatusBadgeProps {
  compact?: boolean;
}

export function ModelStatusBadge({ compact = false }: ModelStatusBadgeProps) {
  const { phase, modelName, lastCheckedAt, errorMessage, refreshHealth } = useModelHealth();

  if (phase === 'loading') {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-mono text-stone-600 whitespace-nowrap shrink-0">
        <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-700 shrink-0" />
        <span>Checking Model...</span>
      </div>
    );
  }

  if (phase === 'connected') {
    return (
      <div className="inline-flex items-center gap-2 text-xs font-mono whitespace-nowrap shrink-0">
        <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
          <span>MODEL CONNECTED</span>
        </span>
        {!compact && modelName && (
          <span className="hidden xl:inline text-stone-500">
            · {modelName}
          </span>
        )}
        <button
          type="button"
          onClick={refreshHealth}
          title={lastCheckedAt ? `Refresh model status (last checked ${lastCheckedAt})` : 'Refresh model status'}
          aria-label="Refresh model health status"
          className="inline-flex items-center justify-center w-6 h-6 rounded-md text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3 h-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 text-xs font-mono whitespace-nowrap shrink-0">
      <span
        title={errorMessage ?? 'Model is not connected'}
        className="inline-flex items-center gap-1.5 text-amber-700 font-medium"
      >
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>MODEL NOT CONNECTED</span>
      </span>
      <button
        type="button"
        onClick={refreshHealth}
        title={lastCheckedAt ? `Retry health check (last checked ${lastCheckedAt})` : 'Retry health check'}
        aria-label="Retry model health check"
        className="inline-flex items-center justify-center w-6 h-6 rounded-md text-stone-500 hover:text-stone-900 hover:bg-stone-200/70 transition-colors cursor-pointer"
      >
        <RefreshCw className="w-3 h-3" />
      </button>
    </div>
  );
}
