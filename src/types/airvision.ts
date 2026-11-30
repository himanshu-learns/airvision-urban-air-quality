export type SensorKey =
  | 'PT08_S1_CO'
  | 'PT08_S2_NMHC'
  | 'PT08_S3_NOx'
  | 'PT08_S4_NO2'
  | 'PT08_S5_O3'
  | 'T'
  | 'RH'
  | 'AH';

export interface SensorInputs {
  PT08_S1_CO: number;
  PT08_S2_NMHC: number;
  PT08_S3_NOx: number;
  PT08_S4_NO2: number;
  PT08_S5_O3: number;
  T: number;
  RH: number;
  AH: number;
}

export interface SensorSpec {
  key: SensorKey;
  uciColumn: string;
  label: string;
  chemicalTarget: string;
  sensorType: string;
  unit: string;
  min: number;
  max: number;
  step: number;
  defaultValue: number;
  description: string;
}

export interface SensorReadingsPayload {
  'PT08.S1(CO)': number;
  'PT08.S2(NMHC)': number;
  'PT08.S3(NOx)': number;
  'PT08.S4(NO2)': number;
  'PT08.S5(O3)': number;
  T: number;
  RH: number;
  AH: number;
}

export interface PredictApiRequest {
  sensor_readings: SensorReadingsPayload;
}

export interface PredictApiResponse {
  predicted_benzene_ug_m3: number;
  model_name?: string;
  model_version?: string;
  inference_ms?: number;
  timestamp?: string;
}

export type PredictionStatus = 'idle' | 'loading' | 'success' | 'error';

export interface PredictionState {
  status: PredictionStatus;
  endpointUrl: string;
  result: PredictApiResponse | null;
  errorCode: string | null;
  errorMessage: string | null;
  errorDetail: string | null;
  lastSubmittedPayload: PredictApiRequest | null;
  submittedAt: string | null;
}

export interface HourlySamplePoint {
  hour: string;
  c6h6: number;
  pt08S1Co: number;
  pt08S4No2: number;
  temp: number;
}

export interface MonthlySamplePoint {
  month: string;
  meanC6h6: number;
  peakC6h6: number;
  avgTemp: number;
  avgRh: number;
}

export interface ModelBenchmark {
  id: string;
  name: string;
  family: string;
  r2: number;
  rmse: number;
  mae: number;
  evaluationSplit: string;
  trainingNote: string;
  status: string;
  isDeployed?: boolean;
}
