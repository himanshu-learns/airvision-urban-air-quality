import { SENSOR_SPECS, UCI_DATASET_METADATA } from '../data/uciSampleData';

const API_CONTRACT_SNIPPET = `GET /api/health
-> { "status": "ok", "model_status": "MODEL_CONNECTED", "model_connected": true }

POST /api/predict
Content-Type: application/json

{
  "sensor_readings": {
    "PT08.S1(CO)": 1360.0,
    "PT08.S2(NMHC)": 1046.0,
    "PT08.S3(NOx)": 1056.0,
    "PT08.S4(NO2)": 1692.0,
    "PT08.S5(O3)": 1268.0,
    "T": 13.6,
    "RH": 48.9,
    "AH": 0.7578
  }
}

// 200 OK (300-tree RandomForestRegressor):
{
  "status": "SUCCESS",
  "predicted_benzene_ug_m3": 11.9,
  "unit": "µg/m³",
  "model_name": "RandomForestRegressor",
  "model_version": "1.0.0"
}`;

export function DatasetResearchSection() {
  return (
    <section id="dataset" className="py-20 lg:py-24 bg-[#FAF8F5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Section Header */}
        <div className="space-y-2.5 max-w-3xl">
          <p className="text-xs font-mono uppercase tracking-[0.14em] text-teal-700">
            05 · Dataset &amp; Methodology
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-stone-900 tracking-tight [text-wrap:balance]">
            UCI Air Quality corpus &amp; inference contract
          </h2>
          <p className="text-sm sm:text-base text-stone-600 leading-relaxed">
            Scientific provenance of the multi-sensor gas array corpus (De Vito et al., 2008) and
            the schema governing server-side Node.js Random Forest inference.
          </p>
        </div>

        {/* Research Provenance & API Contract */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-6 space-y-6 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <h3 className="font-display text-lg font-medium text-stone-900 pb-3 border-b border-stone-200">
              Experimental methodology &amp; data filtering
            </h3>

            <div className="space-y-4 text-sm text-stone-600 leading-relaxed">
              <p>
                The{' '}
                <strong className="text-stone-900 font-medium">
                  {UCI_DATASET_METADATA.dataset} Dataset
                </strong>{' '}
                spans{' '}
                <span className="font-medium text-stone-800">
                  {UCI_DATASET_METADATA.recordingPeriod}
                </span>
                , containing{' '}
                <span className="font-mono tabular-nums text-stone-900 font-medium">
                  {UCI_DATASET_METADATA.originalObservations.toLocaleString()}
                </span>{' '}
                non-empty hourly averaged observations collected from five metal-oxide chemical
                sensors co-located with a certified reference analyzer in an Italian urban roadway
                setting.
              </p>
              <p>
                After excluding records tagged with the missing-value sentinel{' '}
                <code className="font-mono text-teal-800 bg-[#F4F0E8] px-1.5 py-0.5 rounded">
                  -200
                </code>{' '}
                in target{' '}
                <code className="font-mono text-teal-800 bg-[#F4F0E8] px-1.5 py-0.5 rounded">
                  C6H6(GT)
                </code>{' '}
                or sensor features,{' '}
                <span className="font-mono tabular-nums text-stone-900 font-medium">
                  {UCI_DATASET_METADATA.usableBenzeneObservations.toLocaleString()}
                </span>{' '}
                usable observations remain for training and evaluating the{' '}
                <span className="text-stone-900 font-medium">
                  {UCI_DATASET_METADATA.decisionTrees}-tree {UCI_DATASET_METADATA.algorithm}
                </span>
                .
              </p>
              <p className="text-xs text-stone-500 pt-3 border-t border-stone-200">
                Spatial Clarification: The 3D India relief in the hero section is strictly a visual
                spatial element for AIRVISION and does not represent live Indian air-quality feeds
                or Indian ground monitoring stations.
              </p>
            </div>

            {/* Compact 8-Feature Reference List */}
            <div className="pt-1">
              <p className="text-xs font-mono uppercase tracking-wider text-stone-500 mb-3">
                Input feature order ({UCI_DATASET_METADATA.inputFeatures} features →{' '}
                {UCI_DATASET_METADATA.predictionTarget} in {UCI_DATASET_METADATA.unit})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {SENSOR_SPECS.map((s) => (
                  <div
                    key={s.key}
                    className="flex items-center justify-between gap-2 bg-[#FAF8F5] border border-stone-200 rounded-lg px-3 py-2"
                  >
                    <span className="font-mono font-medium text-stone-900">{s.uciColumn}</span>
                    <span className="text-stone-500 truncate">{s.chemicalTarget}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Node.js API Integration Blueprint */}
          <div className="lg:col-span-5 bg-white border border-stone-200 rounded-2xl p-6 flex flex-col justify-between space-y-4 shadow-[0_1px_2px_rgba(28,25,23,0.04)]">
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
                <h3 className="font-display text-lg font-medium text-stone-900">
                  Server-side inference contract
                </h3>
                <span className="text-[11px] font-mono text-stone-500">REST · JSON</span>
              </div>

              <p className="text-xs text-stone-600 leading-relaxed">
                Express routes{' '}
                <code className="font-mono text-teal-800">GET /api/health</code> and{' '}
                <code className="font-mono text-teal-800">POST /api/predict</code> validate all
                eight numeric inputs and evaluate every tree in the serialized artifact on the
                server.
              </p>

              <pre className="bg-[#F4F0E8] border border-stone-200 rounded-xl p-4 text-[11px] font-mono text-stone-800 overflow-x-auto leading-relaxed">
                {API_CONTRACT_SNIPPET}
              </pre>
            </div>

            <div className="pt-3 border-t border-stone-200 text-xs text-stone-500">
              Active model artifact:{' '}
              <span className="font-mono text-stone-800">
                server/models/random_forest_c6h6.json
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
