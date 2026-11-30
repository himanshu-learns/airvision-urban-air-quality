export const REQUIRED_SENSOR_FEATURES = [
  'PT08.S1(CO)',
  'PT08.S2(NMHC)',
  'PT08.S3(NOx)',
  'PT08.S4(NO2)',
  'PT08.S5(O3)',
  'T',
  'RH',
  'AH',
] as const;

export type RequiredSensorFeature = (typeof REQUIRED_SENSOR_FEATURES)[number];

export type ValidatedSensorReadings = Record<RequiredSensorFeature, number>;

export interface ValidationFailure {
  ok: false;
  code: 'INVALID_REQUEST_BODY' | 'MISSING_SENSOR_READINGS' | 'INVALID_FEATURE_SET' | 'INVALID_FEATURE_VALUE';
  message: string;
  details: {
    missing_features?: string[];
    unexpected_features?: string[];
    invalid_values?: Array<{ feature: string; reason: string }>;
  };
}

export interface ValidationSuccess {
  ok: true;
  readings: ValidatedSensorReadings;
}

export type ValidationResult = ValidationSuccess | ValidationFailure;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === Object.prototype || proto === null;
}

export function validatePredictPayload(body: unknown): ValidationResult {
  if (!isPlainObject(body)) {
    return {
      ok: false,
      code: 'INVALID_REQUEST_BODY',
      message: 'Request body must be a JSON object containing a "sensor_readings" object.',
      details: {},
    };
  }

  const topLevelKeys = Object.keys(body);
  const unexpectedTopLevel = topLevelKeys.filter((key) => key !== 'sensor_readings');
  if (unexpectedTopLevel.length > 0) {
    return {
      ok: false,
      code: 'INVALID_REQUEST_BODY',
      message: `Unexpected top-level field(s): ${unexpectedTopLevel.join(', ')}. Expected only "sensor_readings".`,
      details: {
        unexpected_features: unexpectedTopLevel,
      },
    };
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'sensor_readings')) {
    return {
      ok: false,
      code: 'MISSING_SENSOR_READINGS',
      message: 'Missing required "sensor_readings" object in request body.',
      details: {
        missing_features: [...REQUIRED_SENSOR_FEATURES],
      },
    };
  }

  const rawReadings = body.sensor_readings;
  if (!isPlainObject(rawReadings)) {
    return {
      ok: false,
      code: 'MISSING_SENSOR_READINGS',
      message: '"sensor_readings" must be a JSON object mapping the eight required sensor feature names to finite numbers.',
      details: {},
    };
  }

  const providedKeys = Object.keys(rawReadings);
  const requiredSet = new Set<string>(REQUIRED_SENSOR_FEATURES);

  const missingFeatures = REQUIRED_SENSOR_FEATURES.filter(
    (feature) => !Object.prototype.hasOwnProperty.call(rawReadings, feature),
  );
  const unexpectedFeatures = providedKeys.filter((key) => !requiredSet.has(key));

  if (missingFeatures.length > 0 || unexpectedFeatures.length > 0) {
    const parts: string[] = [];
    if (missingFeatures.length > 0) {
      parts.push(`Missing required feature(s): ${missingFeatures.join(', ')}`);
    }
    if (unexpectedFeatures.length > 0) {
      parts.push(`Unexpected feature(s): ${unexpectedFeatures.join(', ')}`);
    }

    return {
      ok: false,
      code: 'INVALID_FEATURE_SET',
      message: `${parts.join('. ')}. Exactly these 8 features are required: ${REQUIRED_SENSOR_FEATURES.join(', ')}.`,
      details: {
        ...(missingFeatures.length > 0 ? { missing_features: missingFeatures } : {}),
        ...(unexpectedFeatures.length > 0 ? { unexpected_features: unexpectedFeatures } : {}),
      },
    };
  }

  const invalidValues: Array<{ feature: string; reason: string }> = [];
  const validated = {} as ValidatedSensorReadings;

  for (const feature of REQUIRED_SENSOR_FEATURES) {
    const value = rawReadings[feature];
    if (typeof value !== 'number' || !Number.isFinite(value)) {
      invalidValues.push({
        feature,
        reason:
          typeof value === 'number'
            ? 'Value must be a finite number (NaN and Infinity are not allowed).'
            : `Expected finite number, received ${value === null ? 'null' : typeof value}.`,
      });
    } else {
      validated[feature] = value;
    }
  }

  if (invalidValues.length > 0) {
    return {
      ok: false,
      code: 'INVALID_FEATURE_VALUE',
      message: `Invalid numeric value(s) for: ${invalidValues.map((v) => v.feature).join(', ')}. All eight sensor readings must be finite numbers.`,
      details: {
        invalid_values: invalidValues,
      },
    };
  }

  return {
    ok: true,
    readings: validated,
  };
}
