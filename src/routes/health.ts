import { Request, Response, Router } from 'express';
import { logger } from '../logger';

const router = Router();

router.get('/', (req: Request, res: Response) => {
  const uptime = process.uptime();
  logger.info({ method: req.method, path: req.originalUrl, uptime }, 'Health check requested');
  res.status(200).json({
    status: 'ok',
    uptime,
    timestamp: new Date().toISOString(),
  });
});

export default router;
