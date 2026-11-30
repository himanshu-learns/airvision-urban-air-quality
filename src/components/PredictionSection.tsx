import { useMemo, useState, type FormEvent } from 'react';
import { Loader2, RotateCcw, Send } from 'lucide-react';
import {
  DEFAULT_SENSOR_INPUTS,
  SENSOR_SPECS,
  UCI_INPUT_PRESETS,
} from '../data/uciSampleData';
import type {
  PredictApiRequest,
  PredictApiResponse,
  PredictionState,
  SensorInputs,
  SensorKey,
  SensorSpec,
} from '../types/airvision';
import { PredictionResultCard } from './PredictionResultCard';

const PREDICT_API_ENDPOINT = '/api/predict';

function toPredictPayload(inputs: SensorInputs): PredictApiRequest {
  return {
    sensor_readings: {
      'PT08.S1(CO)': Number(inputs.PT08_S1_CO),
      'PT08.S2(NMHC)': Number(inputs.PT08_S2_NMHC),
      'PT08.S3(NOx)': Number(inputs.PT08_S3_NOx),
      'PT08.S4(NO2)': Number(inputs.PT08_S4_NO2),
      'PT08.S5(O3)': Number(inputs.PT08_S5_O3),
      T: Number(inputs.T),
      RH: Number(inputs.RH),
      AH: Number(inputs.AH),
    },
  };
}

export function PredictionSection() {
  const [inputs, setInputs] = useState<SensorInputs>(DEFAULT_SENSOR_INPUTS);
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Partial<Record<SensorKey, string>>>({});

  const [predictionState, setPredictionState] = useState<PredictionState>({
    status: 'idle',
    endpointUrl: PREDICT_API_ENDPOINT,
    result: null,
    errorCode: null,
    errorMessage: null,
    errorDetail: null,
    lastSubmittedPayload: null,
    submittedAt: null,
  });

  const livePayload = useMemo(() => toPredictPayload(inputs), [inputs]);
  const chemicalSensors = useMemo(() => SENSOR_SPECS.slice(0, 5), []);
  const meteorologicalSensors = useMemo(() => SENSOR_SPECS.slice(5), []);

  const validateInputs = (current: SensorInputs): boolean => {
    const errors: Partial<Record<SensorKey, string>> = {};
    for (const spec of SENSOR_SPECS) {
      const val = current[spec.key];
      if (!Number.isFinite(val)) {
        errors[spec.key] = 'Enter a valid numeric value.';
      } else if (val < spec.min || val > spec.max) {
        errors[spec.key] = `Must be within ${spec.min} – ${spec.max} ${spec.unit}.`;
      }
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSensorChange = (key: SensorKey, rawValue: string) => {
    setActivePresetId(null);
    const parsed = rawValue === '' ? Number.NaN : Number(rawValue);
    setInputs((prev) => ({
      ...prev,
      [key]: parsed,
    }));
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const handleLoadPreset = (presetId: string) => {
    const found = UCI_INPUT_PRESETS.find((p) => p.id === presetId);
    if (!found) return;
    setInputs({ ...found.values });
    setActivePresetId(found.id);
    setFieldErrors({});
  };

  const handleReset = () => {
    setInputs({ ...DEFAULT_SENSOR_INPUTS });
    setActivePresetId(null);
    setFieldErrors({});
    setPredictionState({
      status: 'idle',
      endpointUrl: PREDICT_API_ENDPOINT,
      result: null,
      errorCode: null,
      errorMessage: null,
      errorDetail: null,
      lastSubmittedPayload: null,
      submittedAt: null,
    });
  };

  const dispatchPredictionRequest = async () => {
    if (!validateInputs(inputs)) return;

    const payload = toPredictPayload(inputs);
    const timestampLabel = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    setPredictionState({
      status: 'loading',
      endpointUrl: PREDICT_API_ENDPOINT,
      result: null,
      errorCode: null,
      errorMessage: null,
      errorDetail: null,
      lastSubmittedPayload: payload,
      submittedAt: timestampLabel,
    });

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 8000);

    try {
      const response = await fetch(PREDICT_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      const contentType = response.headers.get('content-type') || '';
      const data = contentType.includes('application/json')
        ? ((await response.json()) as Record<string, unknown>)
        : {};

      if (!response.ok) {
        const serverCode =
          typeof data.code === 'string'
            ? data.code
            : typeof data.status === 'string'
              ? data.status
              : `HTTP_${response.status}`;

        const serverMessage =
          serverCode === 'MODEL_NOT_CONNECTED'
            ? 'MODEL_NOT_CONNECTED'
            : `Prediction Request Failed (HTTP ${response.status})`;

        const serverDetail =
          typeof data.message === 'string'
            ? data.message
            : `Server responded with HTTP ${response.status} ${response.statusText}.`;

        setPredictionState({
          status: 'error',
          endpointUrl: PREDICT_API_ENDPOINT,
          result: null,
          errorCode: serverCode,
          errorMessage: serverMessage,
          errorDetail: serverDetail,
          lastSubmittedPayload: payload,
          submittedAt: timestampLabel,
        });
        return;
      }

      const rawPrediction = data.predicted_benzene_ug_m3;
      if (typeof rawPrediction !== 'number' || !Number.isFinite(rawPrediction)) {
        setPredictionState({
          status: 'error',
          endpointUrl: PREDICT_API_ENDPOINT,
          result: null,
          errorCode: 'INVALID_RESPONSE_SCHEMA',
          errorMessage: 'Invalid Prediction Response Schema',
          errorDetail:
            'Expected numeric field "predicted_benzene_ug_m3" in JSON response from /api/predict.',
          lastSubmittedPayload: payload,
          submittedAt: timestampLabel,
        });
        return;
      }

      const parsedResult: PredictApiResponse = {
        predicted_benzene_ug_m3: rawPrediction,
        model_name: typeof data.model_name === 'string' ? data.model_name : undefined,
        model_version: typeof data.model_version === 'string' ? data.model_version : undefined,
        inference_ms: typeof data.inference_ms === 'number' ? data.inference_ms : undefined,
        timestamp: typeof data.timestamp === 'string' ? data.timestamp : undefined,
      };

      setPredictionState({
        status: 'success',
        endpointUrl: PREDICT_API_ENDPOINT,
        result: parsedResult,
        errorCode: null,
        errorMessage: null,
        errorDetail: null,
        lastSubmittedPayload: payload,
        submittedAt: timestampLabel,
      });
    } catch (err) {
      clearTimeout(timeoutId);
      const isAbort = err instanceof DOMException && err.name === 'AbortError';
      setPredictionState({
        status: 'error',
        endpointUrl: PREDICT_API_ENDPOINT,
        result: null,
        errorCode: isAbort ? 'REQUEST_TIMEOUT' : 'NETWORK_ERROR',
        errorMessage: isAbort
          ? 'Prediction Request Timed Out'
          : 'Unable to Reach /api/predict',
        errorDetail: isAbort
          ? 'No response received from /api/predict within 8 seconds.'
          : 'Network error communicating with the Node.js server endpoint at /api/predict.',
        lastSubmittedPayload: payload,
        submittedAt: timestampLabel,
      });
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void dispatchPredictionRequest();
  };

  const renderSensorControl = (spec: SensorSpec) => {
    const val = inputs[spec.key];
    const error = fieldErrors[spec.key];
    const sliderVal = Number.isFinite(val)
      ? Math.min(spec.max, Math.max(spec.min, val))
      : spec.defaultValue;
    const displayUnit = spec.unit === 'sensor units' ? 'units' : spec.unit;

    return (
      <div
        key={spec.key}
        className={`bg-[#FAF8F5] border rounded-xl p-4 space-y-2.5 transition-colors ${
          error
            ? 'border-rose-400'
            : 'border-stone-200/90 focus-within:border-teal-700/60'
        }`}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <label
              htmlFor={`input-${spec.key}`}
              className="text-xs font-mono font-semibold text-stone-900"
            >
              {spec.uciColumn}
            </label>
            <p className="text-[11px] text-stone-500 mt-0.5">{spec.label}</p>
          </div>
          <span className="text-[11px] font-mono text-stone-500 whitespace-nowrap shrink-0">
            {spec.min} – {spec.max}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <input
            id={`input-${spec.key}`}
            name={spec.uciColumn}
            type="number"
            min={spec.min}
            max={spec.max}
            step={spec.step}
            value={Number.isFinite(val) ? val : ''}
            onChange={(e) => handleSensorChange(spec.key, e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono tabular-nums text-stone-900 bg-white border border-stone-200 focus:border-teal-700 rounded-lg outline-none"
          />
          <span className="text-xs font-mono text-stone-500 whitespace-nowrap shrink-0 min-w-[3rem] text-right">
            {displayUnit}
          </span>
        </div>

        <input
          type="range"
          aria-label={`${spec.uciColumn} calibration slider`}
          min={spec.min}
          max={spec.max}
          step={spec.step}
          value={sliderVal}
          onChange={(e) => handleSensorChange(spec.key, e.target.value)}
          className="w-full sensor-slider"
        />

        {error && (
          <p className="text-[11px] font-medium text-rose-700" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <section
      id="predict"
      className="py-16 lg:py-24 border-b border-stone-200/80 bg-[#FAF8F5]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono text-teal-800 tracking-wide">
              02. Benzene Inference Studio
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight [text-wrap:balance]">
              Eight-Input Chemical Sensor Prediction
            </h2>
            <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
              Adjust the five metal-oxide channels and three meteorological measurements below,
              then submit to <span className="font-mono text-stone-800">POST /api/predict</span>{' '}
              for deterministic Random Forest evaluation.
            </p>
          </div>
          <span className="text-xs font-mono text-stone-500 whitespace-nowrap shrink-0">
            Endpoint · POST /api/predict
          </span>
        </div>

        {/* 2-Column Split: 8-Sensor Form + Benzene Result Card */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <form
            onSubmit={handleSubmit}
            noValidate
            className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)] flex flex-col justify-between space-y-7"
          >
            <div className="space-y-7">
              {/* Sample Input Presets */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-stone-200/80">
                <div>
                  <p className="text-xs font-semibold text-stone-800">
                    Load Historical UCI Input Vector
                  </p>
                  <p className="text-[11px] text-stone-500 mt-0.5">
                    Populates sensor inputs only; prediction is always computed by the server
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {UCI_INPUT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleLoadPreset(preset.id)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activePresetId === preset.id
                          ? 'bg-teal-700 text-white'
                          : 'bg-[#FAF8F5] text-stone-700 hover:text-stone-950 border border-stone-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Group 1: Metal-Oxide Chemical Sensors */}
              <div className="space-y-3">
                <p className="text-xs font-mono text-stone-500">
                  Metal-Oxide Chemical Sensors (5 Channels)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {chemicalSensors.map(renderSensorControl)}
                </div>
              </div>

              {/* Group 2: Meteorological Inputs */}
              <div className="space-y-3 pt-2 border-t border-stone-200/70">
                <p className="text-xs font-mono text-stone-500">
                  Meteorological Conditions (3 Channels)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {meteorologicalSensors.map(renderSensorControl)}
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div className="pt-5 border-t border-stone-200/80 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-stone-700 hover:text-stone-950 bg-[#FAF8F5] border border-stone-200 hover:border-stone-300 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Defaults</span>
              </button>

              <button
                type="submit"
                disabled={predictionState.status === 'loading'}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
              >
                {predictionState.status === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>
                  {predictionState.status === 'loading'
                    ? 'Predicting...'
                    : 'Predict Benzene (C6H6)'}
                </span>
              </button>
            </div>
          </form>

          {/* Benzene Prediction Result Card */}
          <div className="lg:col-span-5">
            <PredictionResultCard
              state={predictionState}
              livePayload={livePayload}
              onRetry={() => void dispatchPredictionRequest()}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
