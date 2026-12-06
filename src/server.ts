// Must be the first import so OpenTelemetry can patch modules before they load
import { sdk } from './instrumentation';
import app from './app';

const PORT = Number(process.env.PORT) || 3000;

const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

const shutdown = (signal: string): void => {
  console.log(`${signal} received, shutting down gracefully`);
  server.close(() => {
    sdk
      .shutdown()
      .catch((err) => console.error('Error shutting down OpenTelemetry', err))
      .finally(() => process.exit(0));
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
