import { useState } from 'react';
import { SENSOR_SPECS, UCI_DATASET_METADATA } from '../data/uciSampleData';
import type { SensorSpec } from '../types/airvision';
import { ModelStatusBadge } from './ModelStatusBadge';

export function DashboardSection() {
  const [selectedSensor, setSelectedSensor] = useState<SensorSpec>(SENSOR_SPECS[1]); // PT08.S2(NMHC)

  return (
    <section
      id="dashboard"
      className="py-16 lg:py-24 border-b border-stone-200/80 bg-[#F4F0E8]/55"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header + Live Shared Model Status */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono text-teal-800 tracking-wide">
              01. Research Dashboard
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-stone-900 tracking-tight [text-wrap:balance]">
              Dataset Specifications &amp; Model Architecture
            </h2>
            <p className="text-sm sm:text-[15px] text-stone-600 leading-relaxed">
              Verified experimental scope of the historical{' '}
              <span className="font-medium text-stone-800">{UCI_DATASET_METADATA.dataset}</span>{' '}
              study and the active server-side Random Forest inference pipeline.
            </p>
          </div>

          <div className="bg-white border border-stone-200/90 rounded-xl px-4 py-3 shadow-[0_1px_2px_rgba(28,25,23,0.03)]">
            <p className="text-[11px] font-mono text-stone-500 mb-1">Live Backend Health</p>
            <ModelStatusBadge />
          </div>
        </div>

        {/* Clean Key-Value Research Summary Strip (Single crisp container, hairline dividers) */}
        <div className="bg-white border border-stone-200/90 rounded-2xl shadow-[0_1px_3px_rgba(28,25,23,0.04)] overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-stone-200/80">
            <div className="p-6 space-y-1.5">
              <p className="text-xs text-stone-500 font-medium">Usable Modelling Samples</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-stone-900">
                {UCI_DATASET_METADATA.usableBenzeneObservations.toLocaleString()}
                <span className="text-xs font-normal text-stone-500 ml-2">
                  / {UCI_DATASET_METADATA.originalObservations.toLocaleString()} raw
                </span>
              </p>
              <p className="text-xs text-stone-500">
                {UCI_DATASET_METADATA.recordingPeriod}
              </p>
            </div>

            <div className="p-6 space-y-1.5">
              <p className="text-xs text-stone-500 font-medium">Prediction Target</p>
              <p className="font-mono text-2xl font-semibold text-teal-800">
                {UCI_DATASET_METADATA.predictionTarget}
              </p>
              <p className="text-xs text-stone-500">
                Measured concentration in {UCI_DATASET_METADATA.unit}
              </p>
            </div>

            <div className="p-6 space-y-1.5">
              <p className="text-xs text-stone-500 font-medium">Calibrated Input Features</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-stone-900">
                {UCI_DATASET_METADATA.inputFeatures}
                <span className="text-xs font-normal text-stone-500 ml-2">channels</span>
              </p>
              <p className="text-xs text-stone-500">
                5 metal-oxide sensors · 3 meteorological
              </p>
            </div>

            <div className="p-6 space-y-1.5">
              <p className="text-xs text-stone-500 font-medium">Ensemble Algorithm</p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-stone-900">
                {UCI_DATASET_METADATA.decisionTrees}
                <span className="text-xs font-normal text-stone-500 ml-2">trees</span>
              </p>
              <p className="text-xs text-stone-500">
                {UCI_DATASET_METADATA.algorithm}
              </p>
            </div>
          </div>

          <div className="px-6 py-3.5 bg-[#FAF8F5] border-t border-stone-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-stone-600">
            <span>
              <strong className="font-medium text-stone-800">Source Provenance:</strong>{' '}
              Historical urban roadside multisensor study (Italy). Not live Indian air-quality data.
            </span>
            <span className="font-mono text-[11px] text-stone-500 whitespace-nowrap shrink-0">
              Dataset: {UCI_DATASET_METADATA.dataset}
            </span>
          </div>
        </div>

        {/* Clean 2-Column Sensor Channel Reference (List + Detail, minimal borders) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)]">
            <div className="flex items-center justify-between gap-4 pb-4 border-b border-stone-200/80">
              <h3 className="font-display text-lg font-semibold text-stone-900">
                Eight Input Channels
              </h3>
              <span className="text-xs font-mono text-stone-500">
                Select a channel to inspect range
              </span>
            </div>

            <div className="divide-y divide-stone-200/70 mt-2">
              {SENSOR_SPECS.map((sensor) => {
                const active = selectedSensor.key === sensor.key;
                return (
                  <button
                    key={sensor.key}
                    type="button"
                    onClick={() => setSelectedSensor(sensor)}
                    className={`w-full text-left px-3 py-3 rounded-lg transition-colors flex items-center justify-between gap-4 cursor-pointer ${
                      active
                        ? 'bg-teal-700/8 text-stone-950'
                        : 'text-stone-700 hover:bg-stone-100/70'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            active ? 'text-teal-800' : 'text-stone-800'
                          }`}
                        >
                          {sensor.uciColumn}
                        </span>
                        <span className="text-xs text-stone-500 truncate">
                          {sensor.label}
                        </span>
                      </div>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-stone-500 whitespace-nowrap shrink-0">
                      {sensor.min} – {sensor.max} {sensor.unit === 'sensor units' ? 'units' : sensor.unit}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Channel Detail Readout */}
          <div className="lg:col-span-5 bg-white border border-stone-200/90 rounded-2xl p-6 shadow-[0_1px_3px_rgba(28,25,23,0.04)] space-y-6">
            <div className="pb-4 border-b border-stone-200/80">
              <p className="text-xs font-mono text-teal-800">{selectedSensor.sensorType}</p>
              <h3 className="font-display text-xl font-semibold text-stone-900 mt-1">
                {selectedSensor.uciColumn}
              </h3>
              <p className="text-sm text-stone-600 mt-0.5">{selectedSensor.label}</p>
            </div>

            <p className="text-sm text-stone-600 leading-relaxed">
              {selectedSensor.description}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4">
                <p className="text-[11px] font-mono text-stone-500">Observed Minimum</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-stone-900 mt-1">
                  {selectedSensor.min}
                  <span className="text-xs font-normal text-stone-500 ml-1.5">
                    {selectedSensor.unit === 'sensor units' ? 'units' : selectedSensor.unit}
                  </span>
                </p>
              </div>
              <div className="bg-[#FAF8F5] border border-stone-200/80 rounded-xl p-4">
                <p className="text-[11px] font-mono text-stone-500">Observed Maximum</p>
                <p className="font-mono tabular-nums text-lg font-semibold text-stone-900 mt-1">
                  {selectedSensor.max}
                  <span className="text-xs font-normal text-stone-500 ml-1.5">
                    {selectedSensor.unit === 'sensor units' ? 'units' : selectedSensor.unit}
                  </span>
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-stone-200/80 flex items-center justify-between gap-4 text-xs">
              <span className="text-stone-500">
                Role: <span className="text-stone-800 font-medium">{selectedSensor.chemicalTarget}</span>
              </span>
              <a
                href="#predict"
                className="font-medium text-teal-700 hover:text-teal-900 whitespace-nowrap shrink-0"
              >
                Calibrate in Form →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
