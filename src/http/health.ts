import { Router } from 'express';
import { DataSource } from 'typeorm';

export interface ReadinessResult {
  ready: boolean;
  status: 'ready' | 'not_ready';
}

type DatabaseProbe = Pick<DataSource, 'isInitialized' | 'query'>;

export async function checkReadiness(database: DatabaseProbe): Promise<ReadinessResult> {
  if (!database.isInitialized) {
    return { ready: false, status: 'not_ready' };
  }

  try {
    await database.query('SELECT 1');
    return { ready: true, status: 'ready' };
  } catch {
    return { ready: false, status: 'not_ready' };
  }
}

export function createHealthRouter(database: DatabaseProbe): Router {
  const router = Router();

  router.get('/health', (_request, response) => {
    response.status(200).json({ status: 'ok' });
  });

  router.get('/ready', async (_request, response) => {
    const result = await checkReadiness(database);
    response.status(result.ready ? 200 : 503).json({ status: result.status });
  });

  return router;
}
