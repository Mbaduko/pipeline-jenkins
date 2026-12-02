import express, { Application, NextFunction, Request, Response } from 'express';
import healthRouter from './routes/health';
import { registry } from './metrics/registry';
import { httpMetricsMiddleware } from './metrics/http';

const app: Application = express();

app.disable('x-powered-by');
app.use(httpMetricsMiddleware);
app.use(express.json());

app.use('/health', healthRouter);

app.get('/', (_req: Request, res: Response) => {
  res.json({ message: 'Hello from pipeline-jenkins' });
});

app.get('/metrics', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    res.set('Content-Type', registry.contentType);
    res.end(await registry.metrics());
  } catch (err) {
    next(err);
  }
});

app.use((_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not Found' });
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

export default app;
