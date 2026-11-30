import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Loader2,
  RefreshCw,
  ServerOff,
} from 'lucide-react';
import { useModelHealth } from '../context/ModelHealthContext';
import type { PredictApiRequest, PredictionState } from '../types/airvision';

interface PredictionResultCardProps {
  state: PredictionState;
  livePayload: PredictApiRequest;
  onRetry: () => void;
}

export function PredictionResultCard({
  state,
  livePayload,
  onRetry,
}: PredictionResultCardProps) {
  const { phase, modelName: healthModelName } = useModelHealth();
  const [showPayload, setShowPayload] = useState(false);

  const {
    status,
    endpointUrl,
    result,
    errorCode,
    errorMessage,
    errorDetail,
    lastSubmittedPayload,
    submittedAt,
  } = state;

  const euReferenceLimit = 5.0;
  const predictedValue = result?.predicted_benzene_ug_m3;
  const scalePercent =
    typeof predictedValue === 'number'
      ? Math.min(100, Math.max(2, (predictedValue / 25) * 100))
      : 0;

  const isModelNotConnected = errorCode === 'MODEL_NOT_CONNECTED';

  return (
    <aside
      id="result"
      aria-live="polite"
      className="bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)] flex flex-col justify-between h-full"
    >
      <div className="space-y-6">
        {/* Card Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-stone-200/80">
          <div>
            <p className="text-xs font-mono text-teal-800">03. Inference Output</p>
            <h3 className="font-display text-xl font-semibold text-stone-900 mt-1">
              Benzene (C6H6) Prediction
            </h3>
          </div>
          <span className="text-xs font-mono text-stone-500 whitespace-nowrap shrink-0">
            Unit: µg/m³
          </span>
        </div>

        {/* STATE 1: IDLE (Reflects live shared /api/health state) */}
        {status === 'idle' && (
          <div className="space-y-5">
            {phase === 'loading' && (
              <div className="bg-[#FAF8F5] border border-stone-200 rounded-xl p-4 flex items-center gap-2.5 text-xs text-stone-600">
                <Loader2 className="w-4 h-4 animate-spin text-teal-700 shrink-0" />
                <span>Checking server model availability via /api/health...</span>
              </div>
            )}

            {phase === 'connected' && (
              <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-mono font-semibold">
                    MODEL CONNECTED
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {healthModelName ?? 'RandomForestRegressor'} is loaded on the Node.js server.
                  Submit the eight sensor values to compute a real Benzene prediction.
                </p>
              </div>
            )}

            {phase === 'disconnected' && (
              <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-amber-800">
                  <ServerOff className="w-4 h-4 shrink-0" />
                  <span className="text-xs font-mono font-semibold">
                    MODEL NOT CONNECTED
                  </span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Health check did not confirm an active model artifact at{' '}
                  <span className="font-mono text-stone-800">{endpointUrl}</span>. No synthetic
                  predictions will be generated.
                </p>
              </div>
            )}

            <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-6 text-center">
              <p className="text-xs font-mono text-stone-500">
                Predicted Benzene Concentration (C6H6)
              </p>
              <p className="font-mono tabular-nums text-4xl font-semibold text-stone-400 mt-2">
                —.— <span className="text-base font-normal text-stone-400">µg/m³</span>
              </p>
              <p className="text-xs text-stone-500 mt-2">
                Press <strong className="font-medium text-stone-700">Predict Benzene (C6H6)</strong> to run inference
              </p>
            </div>
          </div>
        )}

        {/* STATE 2: LOADING */}
        {status === 'loading' && (
          <div className="bg-[#FAF8F5] border border-teal-700/25 rounded-xl p-7 text-center space-y-3">
            <Loader2 className="w-8 h-8 animate-spin text-teal-700 mx-auto" />
            <div>
              <p className="text-sm font-semibold text-stone-900">
                Running Server-Side Inference
              </p>
              <p className="text-xs font-mono text-teal-800 mt-1">
                POST {endpointUrl}
              </p>
            </div>
            <p className="text-xs text-stone-500">
              Validating 8 sensor channels and evaluating ensemble trees...
            </p>
          </div>
        )}

        {/* STATE 3: SUCCESS */}
        {status === 'success' && typeof predictedValue === 'number' && (
          <div className="space-y-5">
            <div className="bg-emerald-50/75 border border-emerald-200 rounded-xl p-4 flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-semibold text-emerald-900">
                  Server Prediction Complete
                </p>
                <p className="text-emerald-800 font-mono">
                  {result?.model_name ?? 'RandomForestRegressor'}
                  {result?.model_version ? ` v${result.model_version}` : ''}
                  {typeof result?.inference_ms === 'number'
                    ? ` · ${result.inference_ms.toFixed(2)} ms`
                    : ''}
                </p>
              </div>
            </div>

            <div className="bg-[#FAF8F5] border border-stone-200/90 rounded-xl p-6">
              <p className="text-xs font-mono text-stone-500">
                Predicted Benzene Concentration (C6H6)
              </p>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="font-mono tabular-nums text-4xl sm:text-5xl font-semibold text-stone-900">
                  {predictedValue.toFixed(2)}
                </span>
                <span className="font-mono text-sm text-teal-800 font-medium">µg/m³</span>
              </div>

              {/* Reference Scale Bar */}
              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-mono text-stone-500">
                  <span>0 µg/m³</span>
                  <span>EU Annual Ref: {euReferenceLimit.toFixed(1)} µg/m³</span>
                  <span>25+ µg/m³</span>
                </div>
                <div className="relative h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      predictedValue <= euReferenceLimit
                        ? 'bg-emerald-600'
                        : predictedValue <= 12
                          ? 'bg-teal-700'
                          : 'bg-amber-600'
                    }`}
                    style={{ width: `${scalePercent}%` }}
                  />
                </div>
              </div>

              {/* Explicit Model & Timing Breakdown */}
              <dl className="mt-5 pt-4 border-t border-stone-200/80 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-stone-500">Model &amp; Version</dt>
                  <dd className="font-mono text-stone-900 font-medium mt-0.5">
                    {result?.model_name ?? 'RandomForestRegressor'}
                    {result?.model_version ? ` v${result.model_version}` : ''}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Inference Time</dt>
                  <dd className="font-mono tabular-nums text-stone-900 font-medium mt-0.5">
                    {typeof result?.inference_ms === 'number'
                      ? `${result.inference_ms.toFixed(2)} ms`
                      : '—'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        )}

        {/* STATE 4: ERROR / MODEL_NOT_CONNECTED */}
        {status === 'error' && (
          <div className="space-y-4">
            <div
              className={`border rounded-xl p-4 space-y-2 ${
                isModelNotConnected
                  ? 'bg-amber-50/80 border-amber-200'
                  : 'bg-rose-50/80 border-rose-200'
              }`}
            >
              <div
                className={`flex items-start gap-2.5 ${
                  isModelNotConnected ? 'text-amber-800' : 'text-rose-800'
                }`}
              >
                {isModelNotConnected ? (
                  <ServerOff className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <div className="space-y-1">
                  <p className="text-xs font-mono font-semibold">{errorMessage}</p>
                  {errorDetail && (
                    <p className="text-xs text-stone-700 leading-relaxed">{errorDetail}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-[#FAF8F5] border border-stone-200/90 rounded-xl p-4 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-stone-500">Integrity Policy</p>
                <p className="text-xs text-stone-700 mt-0.5">
                  No synthetic prediction value generated.
                </p>
              </div>
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-teal-800 bg-white hover:bg-stone-100 border border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry POST</span>
              </button>
            </div>
          </div>
        )}

        {/* Collapsible Request Payload Inspector */}
        <div className="border-t border-stone-200/80 pt-4">
          <button
            type="button"
            onClick={() => setShowPayload((prev) => !prev)}
            className="w-full flex items-center justify-between text-xs font-medium text-stone-600 hover:text-stone-900 transition-colors cursor-pointer"
          >
            <span>
              {lastSubmittedPayload ? 'Inspect Dispatched JSON Payload' : 'Inspect Request JSON Payload'}
            </span>
            {showPayload ? (
              <ChevronUp className="w-4 h-4 text-stone-500" />
            ) : (
              <ChevronDown className="w-4 h-4 text-stone-500" />
            )}
          </button>

          {showPayload && (
            <pre className="mt-3 bg-[#FAF8F5] border border-stone-200 rounded-xl p-3.5 text-[11px] font-mono text-stone-800 overflow-x-auto leading-relaxed tabular-nums">
              {JSON.stringify(lastSubmittedPayload ?? livePayload, null, 2)}
            </pre>
          )}
        </div>
      </div>

      {/* Footer Timestamp */}
      <div className="mt-6 pt-4 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-stone-400" />
          {submittedAt ? `Last attempt: ${submittedAt}` : 'No prediction dispatched yet'}
        </span>
        <span>POST /api/predict</span>
      </div>
    </aside>
  );
}
