import fs from 'node:fs';
import path from 'node:path';
import {
  isValidRandomForestArtifact,
  type RandomForestArtifact,
} from './randomForestModel.ts';

const MODELS_DIR = path.resolve(process.cwd(), 'server', 'models');
const DEFAULT_MODEL_FILENAME = 'random_forest_c6h6.json';

export interface ModelLoadResult {
  connected: boolean;
  status: 'MODEL_CONNECTED' | 'MODEL_NOT_CONNECTED';
  artifact: RandomForestArtifact | null;
  expectedArtifactPath: string;
  loadError?: string;
}

let cachedPath: string | null = null;
let cachedArtifact: RandomForestArtifact | null = null;

function resolveModelFilePath(): string {
  const configured = process.env.AIRVISION_MODEL_FILE?.trim();
  const targetName = configured || DEFAULT_MODEL_FILENAME;
  const resolved = path.resolve(MODELS_DIR, targetName);

  // Enforce strict directory confinement inside server/models/
  if (!resolved.startsWith(MODELS_DIR + path.sep)) {
    throw new Error('Model artifact path must remain inside server/models.');
  }
  return resolved;
}

export function loadRandomForestModel(): ModelLoadResult {
  const expectedRelative = path.join('server', 'models', DEFAULT_MODEL_FILENAME);
  let resolvedPath: string;

  try {
    resolvedPath = resolveModelFilePath();
  } catch (err) {
    return {
      connected: false,
      status: 'MODEL_NOT_CONNECTED',
      artifact: null,
      expectedArtifactPath: expectedRelative,
      loadError: err instanceof Error ? err.message : 'Invalid model path configuration.',
    };
  }

  if (!fs.existsSync(resolvedPath)) {
    cachedPath = null;
    cachedArtifact = null;
    return {
      connected: false,
      status: 'MODEL_NOT_CONNECTED',
      artifact: null,
      expectedArtifactPath: expectedRelative,
    };
  }

  if (cachedPath === resolvedPath && cachedArtifact) {
    return {
      connected: true,
      status: 'MODEL_CONNECTED',
      artifact: cachedArtifact,
      expectedArtifactPath: expectedRelative,
    };
  }

  try {
    const rawText = fs.readFileSync(resolvedPath, 'utf-8');
    const parsed: unknown = JSON.parse(rawText);

    if (!isValidRandomForestArtifact(parsed)) {
      return {
        connected: false,
        status: 'MODEL_NOT_CONNECTED',
        artifact: null,
        expectedArtifactPath: expectedRelative,
        loadError: 'Model artifact JSON does not match expected Random Forest schema.',
      };
    }

    cachedPath = resolvedPath;
    cachedArtifact = parsed;

    return {
      connected: true,
      status: 'MODEL_CONNECTED',
      artifact: parsed,
      expectedArtifactPath: expectedRelative,
    };
  } catch (err) {
    return {
      connected: false,
      status: 'MODEL_NOT_CONNECTED',
      artifact: null,
      expectedArtifactPath: expectedRelative,
      loadError: err instanceof Error ? err.message : 'Failed to load model artifact.',
    };
  }
}
