import { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  HOURLY_SAMPLE_PREVIEW,
  MONTHLY_SAMPLE_PREVIEW,
  UCI_DATASET_METADATA,
} from '../data/uciSampleData';

type HourlyChannel = 'co' | 'no2' | 'temp';

interface TooltipPayloadItem {
  name?: string;
  value?: number | string;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  label?: string;
}

function EditorialChartTooltip({ active, payload, label }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;

  return (
    <div className="bg-white border border-stone-200 rounded-xl px-3.5 py-2.5 text-xs shadow-sm">
      <p className="font-mono font-medium text-stone-900 mb-1.5">{label}</p>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4 font-mono tabular-nums">
            <span className="text-stone-500">{entry.name}</span>
            <span className="font-medium text-stone-900">{entry.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsSection() {
  const [hourlyChannel, setHourlyChannel] = useState<HourlyChannel>('co');
  const [monthlyView, setMonthlyView] = useState<'concentration' | 'climate'>('concentration');

  return (
    <section id="analytics" className="py-20 lg:py-24 border-b border-stone-200 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-teal-700">
              03 · Research Analytics
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-medium text-stone-900 tracking-tight [text-wrap:balance]">
              Diurnal &amp; seasonal pollutant dynamics
            </h2>
            <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
              Historical patterns observed in the {UCI_DATASET_METADATA.dataset} corpus (
              {UCI_DATASET_METADATA.recordingPeriod}). Charts below present clearly labelled sample
              curve previews alongside verified dataset counts.
            </p>
          </div>

          {/* Explicit Provenance Separation */}
          <div className="bg-white border border-stone-200 rounded-xl px-4 py-3 text-xs space-y-1 shrink-0">
            <p className="font-mono text-stone-900 font-medium">
              Historical Dataset vs. Sample Charts
            </p>
            <p className="text-stone-500">
              Corpus: <span className="font-mono tabular-nums text-stone-700">9,357</span> raw ·{' '}
              <span className="font-mono tabular-nums text-stone-700">8,991</span> usable C6H6 ·
              Curves: Sample reference preview
            </p>
          </div>
        </div>

        {/* 2-Column Responsive Chart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          {/* Chart 1: Hourly Diurnal Profile */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h3 className="font-display text-lg font-medium text-stone-900">
                  Hourly diurnal cycle
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sample 24h C6H6 (µg/m³) reference paired with co-located channels
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setHourlyChannel('co')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hourlyChannel === 'co'
                      ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  + CO Sensor
                </button>
                <button
                  type="button"
                  onClick={() => setHourlyChannel('no2')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hourlyChannel === 'no2'
                      ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  + NO2 Sensor
                </button>
                <button
                  type="button"
                  onClick={() => setHourlyChannel('temp')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    hourlyChannel === 'temp'
                      ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  + Temp (°C)
                </button>
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart
                  data={HOURLY_SAMPLE_PREVIEW}
                  margin={{ top: 10, right: 8, left: -14, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="c6h6WarmFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0F766E" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#0F766E" stopOpacity={0.01} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis
                    dataKey="hour"
                    stroke="#A8A29E"
                    tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#0F766E"
                    tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#0369A1"
                    tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                  />
                  <Tooltip content={<EditorialChartTooltip />} />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="c6h6"
                    name="C6H6 (µg/m³)"
                    stroke="#0F766E"
                    strokeWidth={2.2}
                    fill="url(#c6h6WarmFill)"
                  />
                  {hourlyChannel === 'co' && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="pt08S1Co"
                      name="PT08.S1(CO)"
                      stroke="#0369A1"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                      dot={false}
                    />
                  )}
                  {hourlyChannel === 'no2' && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="pt08S4No2"
                      name="PT08.S4(NO2)"
                      stroke="#0369A1"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                      dot={false}
                    />
                  )}
                  {hourlyChannel === 'temp' && (
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="temp"
                      name="Temp (°C)"
                      stroke="#B45309"
                      strokeWidth={1.8}
                      strokeDasharray="4 3"
                      dot={false}
                    />
                  )}
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-[11px] font-mono text-stone-500">
              <span>Sample preview · Bimodal 08:00 &amp; 20:00 traffic peaks</span>
              <span>Solid: C6H6 · Dashed: Overlay</span>
            </div>
          </div>

          {/* Chart 2: Monthly Seasonal Trends */}
          <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-stone-200">
              <div>
                <h3 className="font-display text-lg font-medium text-stone-900">
                  Monthly seasonal progression
                </h3>
                <p className="text-xs text-stone-500 mt-0.5">
                  Sample monthly C6H6 &amp; meteorological trend (2004–2005 window)
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#F4F0E8] border border-stone-200 rounded-lg self-start">
                <button
                  type="button"
                  onClick={() => setMonthlyView('concentration')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    monthlyView === 'concentration'
                      ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Benzene Mean/Peak
                </button>
                <button
                  type="button"
                  onClick={() => setMonthlyView('climate')}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    monthlyView === 'climate'
                      ? 'bg-white text-teal-800 shadow-xs border border-stone-200'
                      : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Temp &amp; Humidity
                </button>
              </div>
            </div>

            <div className="h-[290px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {monthlyView === 'concentration' ? (
                  <ComposedChart
                    data={MONTHLY_SAMPLE_PREVIEW}
                    margin={{ top: 10, right: 8, left: -14, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis
                      dataKey="month"
                      stroke="#A8A29E"
                      tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    />
                    <YAxis
                      stroke="#0F766E"
                      tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    />
                    <Tooltip content={<EditorialChartTooltip />} />
                    <Bar
                      dataKey="meanC6h6"
                      name="Mean C6H6 (µg/m³)"
                      fill="#0F766E"
                      radius={[4, 4, 0, 0]}
                      barSize={18}
                    />
                    <Line
                      type="monotone"
                      dataKey="peakC6h6"
                      name="Peak C6H6 (µg/m³)"
                      stroke="#0369A1"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#0369A1' }}
                    />
                  </ComposedChart>
                ) : (
                  <AreaChart
                    data={MONTHLY_SAMPLE_PREVIEW}
                    margin={{ top: 10, right: 8, left: -14, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="rhWarmFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#0369A1" stopOpacity={0.22} />
                        <stop offset="95%" stopColor="#0369A1" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis
                      dataKey="month"
                      stroke="#A8A29E"
                      tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    />
                    <YAxis
                      stroke="#0369A1"
                      tick={{ fill: '#57534E', fontSize: 11, fontFamily: 'IBM Plex Mono' }}
                    />
                    <Tooltip content={<EditorialChartTooltip />} />
                    <Area
                      type="monotone"
                      dataKey="avgRh"
                      name="Mean RH (%)"
                      stroke="#0369A1"
                      strokeWidth={2}
                      fill="url(#rhWarmFill)"
                    />
                    <Line
                      type="monotone"
                      dataKey="avgTemp"
                      name="Mean Temp (°C)"
                      stroke="#B45309"
                      strokeWidth={2}
                      dot={{ r: 3, fill: '#B45309' }}
                    />
                  </AreaChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="pt-3 border-t border-stone-200 flex items-center justify-between text-[11px] font-mono text-stone-500">
              <span>Sample preview · Autumn boundary-layer inversions</span>
              <span>Units: µg/m³ · °C · %</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
