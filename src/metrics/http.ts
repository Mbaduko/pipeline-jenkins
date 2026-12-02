import { NextFunction, Request, Response } from 'express';
import { Histogram } from 'prom-client';
import { registry } from './registry';

export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  // Measured server-side latency is ~0.1-0.4 ms (no I/O); resolution focuses on 0.25 ms - 100 ms
  buckets: [0.00025, 0.0005, 0.001, 0.0025, 0.005, 0.01, 0.025, 0.05, 0.1, 0.5],
  registers: [registry],
});

// Use the matched route pattern (e.g. /users/:id), not the raw URL, to keep label values bounded
const getRoute = (req: Request): string => {
  if (!req.route) return 'unmatched';
  const route = `${req.baseUrl}${req.route.path}`;
  return route.length > 1 ? route.replace(/\/$/, '') : route;
};

export const httpMetricsMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  if (req.path === '/metrics') return next();

  const endTimer = httpRequestDuration.startTimer();
  res.on('finish', () => {
    endTimer({ method: req.method, route: getRoute(req), status_code: res.statusCode });
  });
  next();
};
