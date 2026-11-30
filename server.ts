import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { createServer as createViteServer } from 'vite';
import { loadRandomForestModel } from './server/modelLoader.ts';
import { predictWithRandomForest } from './server/randomForestModel.ts';
import { REQUIRED_SENSOR_FEATURES, validatePredictPayload } from './server/validation.ts';

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');

  app.use(express.json({ limit: '16kb' }));

  // Handle malformed JSON payloads cleanly
  app.use((err: unknown, _req: Request, res: Response, next: NextFunction) => {
    if (err instanceof SyntaxError && 'body' in err) {
      res.status(400).json({
        status: 'VALIDATION_ERROR',
        code: 'INVALID_JSON',
        message: 'Malformed JSON in request body.',
      });
      return;
    }
    next(err);
  });

  app.get('/api/health', (_req: Request, res: Response) => {
    const modelState = loadRandomForestModel();
    res.json({
      status: 'ok',
      runtime: 'nodejs',
      model_status: modelState.status,
      model_connected: modelState.connected,
      model_name: modelState.artifact?.model_name ?? null,
      expected_features: [...REQUIRED_SENSOR_FEATURES],
    });
  });

  app.post('/api/predict', (req: Request, res: Response) => {
    const validation = validatePredictPayload(req.body);

    if (!validation.ok) {
      res.status(400).json({
        status: 'VALIDATION_ERROR',
        code: validation.code,
        message: validation.message,
        details: validation.details,
      });
      return;
    }

    const modelState = loadRandomForestModel();

    if (!modelState.connected || !modelState.artifact) {
      res.status(503).json({
        status: 'MODEL_NOT_CONNECTED',
        code: 'MODEL_NOT_CONNECTED',
        message:
          'Prediction model artifact is not connected yet. All eight sensor readings passed server validation, and no synthetic prediction was generated.',
        expected_artifact_path: modelState.expectedArtifactPath,
        validated_features: [...REQUIRED_SENSOR_FEATURES],
        ...(modelState.loadError ? { load_error: modelState.loadError } : {}),
      });
      return;
    }

    try {
      const startedAt = performance.now();
      const predictedBenzene = predictWithRandomForest(modelState.artifact, validation.readings);
      const inferenceMs = Number((performance.now() - startedAt).toFixed(2));

      res.status(200).json({
        status: 'SUCCESS',
        predicted_benzene_ug_m3: predictedBenzene,
        unit: 'µg/m³',
        model_name: modelState.artifact.model_name,
        model_version: modelState.artifact.model_version,
        inference_ms: inferenceMs,
        timestamp: new Date().toISOString(),
      });
    } catch (err) {
      res.status(500).json({
        status: 'INFERENCE_ERROR',
        code: 'INFERENCE_ERROR',
        message:
          err instanceof Error
            ? `Model inference failed: ${err.message}`
            : 'Unexpected error during server-side model inference.',
      });
    }
  });

  // Ensure unknown /api/* routes return JSON 404 rather than falling through to SPA HTML
  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({
      status: 'NOT_FOUND',
      code: 'ENDPOINT_NOT_FOUND',
      message: 'The requested API endpoint does not exist.',
    });
  });

  if (!IS_PRODUCTION) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Production build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`AIRVISION server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start AIRVISION server:', err);
  process.exit(1);
});
