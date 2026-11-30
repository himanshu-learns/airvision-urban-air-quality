import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { CheckCircle2 } from 'lucide-react';
import { MODEL_BENCHMARKS_PREVIEW, UCI_DATASET_METADATA } from '../data/uciSampleData';

type MetricMode = 'rmse' | 'mae' | 'r2';

export function ModelComparisonSection() {
  const [metric, setMetric] = useState<MetricMode>('rmse');

  const metricLabel =
    metric === 'rmse'
      ? 'RMSE (µg/m³ · Lower is better)'
      : metric === 'mae'
        ? 'MAE (µg/m³ · Lower is better)'
        : 'R² Score (Higher is better)';

  return (
    <section id="models" className="py-20 lg:py-24 border-b border-stone-200 bg-[#F4F0E8]/55">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-teal-700">
              04 · Model Comparison &amp; Validation
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-stone-900 tracking-tight [text-wrap:balance]">
              Regression architecture evaluation
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Comparison of the production{' '}
              <span className="font-medium text-stone-900">
                {UCI_DATASET_METADATA.algorithm} ({UCI_DATASET_METADATA.decisionTrees} trees)
              </span>{' '}
              holdout test reference against literature validation and baseline architectures across{' '}
              <span className="font-mono tabular-nums text-stone-800">
                {UCI_DATASET_METADATA.usableBenzeneObservations.toLocaleString()}
              </span>{' '}
              usable observations.
            </p>
          </div>

          <div className="flex items-center gap-2 bg-white border border-stone-200 rounded-xl px-4 py-2.5 text-xs text-stone-700 shrink-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
            <span>
              Active backend model:{' '}
              <span className="font-mono font-medium text-stone-900">
                RandomForestRegressor (300 trees)
              </span>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Bar Chart Comparison */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h3 className="font-display text-lg font-medium text-stone-900">
                  Error &amp; fit comparison
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">{metricLabel}</p>
              </div>
              <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg self-start">
                {(['rmse', 'mae', 'r2'] as MetricMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setMetric(mode)}
                    className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md uppercase transition-colors cursor-pointer ${
                      metric === mode
                        ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={MODEL_BENCHMARKS_PREVIEW}
                  layout="vertical"
                  margin={{ top: 6, right: 20, left: 6, bottom: 6 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis
                    type="number"
                    domain={metric === 'r2' ? [0.95, 1.0] : [0, 'auto']}
                    stroke="#A8A29E"
                    tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={145}
                    stroke="#A8A29E"
                    tick={{ fill: '#44403C', fontSize: 11 }}
                  />
                  <Tooltip
                    cursor={{ fill: 'rgba(15, 118, 110, 0.06)' }}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderColor: '#E7E5E4',
                      borderRadius: '10px',
                      fontSize: '12px',
                      fontFamily: 'IBM Plex Mono',
                      color: '#1C1917',
                      boxShadow: '0 2px 8px rgba(28,25,23,0.06)',
                    }}
                  />
                  <Bar dataKey={metric} radius={[0, 5, 5, 0]} barSize={20}>
                    {MODEL_BENCHMARKS_PREVIEW.map((entry, idx) => (
                      <Cell
                        key={entry.id}
                        fill={
                          entry.isDeployed
                            ? '#0F766E'
                            : idx === 1
                              ? '#0369A1'
                              : '#A8A29E'
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-3 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-stone-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-teal-700 inline-block" />
                Deployed Random Forest (Holdout Test)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-700 inline-block" />
                Validation / Baseline Reference
              </span>
            </div>
          </div>

          {/* Structured Benchmark Table */}
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 overflow-hidden shadow-[0_1px_2px_rgba(28,25,23,0.04)] flex flex-col justify-between">
            <div>
              <div className="pb-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-lg font-medium text-stone-900">
                    Evaluation split &amp; architecture matrix
                  </h3>
                  <p className="text-xs text-stone-500 mt-0.5">
                    Clearly separates the active holdout test model from validation &amp; baseline comparisons
                  </p>
                </div>
                <span className="text-xs font-mono text-stone-500">5 Model Families</span>
              </div>

              <div className="mt-4 overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-[11px] font-mono uppercase tracking-wider text-stone-500">
                      <th className="py-2.5 pr-4 font-medium">Architecture</th>
                      <th className="py-2.5 px-3 font-medium">Evaluation Split</th>
                      <th className="py-2.5 px-3 font-medium text-right">R²</th>
                      <th className="py-2.5 px-3 font-medium text-right">RMSE</th>
                      <th className="py-2.5 px-3 font-medium text-right">MAE</th>
                      <th className="py-2.5 pl-4 font-medium">Runtime Role</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-200/80 text-xs">
                    {MODEL_BENCHMARKS_PREVIEW.map((model) => (
                      <tr
                        key={model.id}
                        className={
                          model.isDeployed
                            ? 'bg-teal-50/45'
                            : 'hover:bg-stone-50 transition-colors'
                        }
                      >
                        <td className="py-3.5 pr-4">
                          <p className="font-medium text-stone-900">{model.name}</p>
                          <p className="text-[11px] text-stone-500 mt-0.5">{model.trainingNote}</p>
                        </td>
                        <td className="py-3.5 px-3 font-mono text-[11px] text-stone-600 whitespace-nowrap">
                          {model.evaluationSplit}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums font-medium text-teal-800">
                          {model.r2.toFixed(3)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-stone-700">
                          {model.rmse.toFixed(2)}
                        </td>
                        <td className="py-3.5 px-3 text-right font-mono tabular-nums text-stone-700">
                          {model.mae.toFixed(2)}
                        </td>
                        <td className="py-3.5 pl-4 font-mono text-[11px] whitespace-nowrap">
                          <span
                            className={
                              model.isDeployed
                                ? 'text-emerald-800 font-medium'
                                : 'text-stone-500'
                            }
                          >
                            {model.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <p className="mt-4 pt-3 border-t border-stone-200 text-xs text-stone-500">
              Note: Live predictions from the Predict section execute exclusively against the deployed{' '}
              <span className="font-mono text-stone-700">random_forest_c6h6.json</span> artifact on
              the Node.js server.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
