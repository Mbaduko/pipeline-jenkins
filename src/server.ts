import app from './app';

const PORT = Number(process.env.PORT) || 3000;

console.log('[otel] service:', process.env.OTEL_SERVICE_NAME);
console.log('[otel] metrics endpoint:', process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT);
console.log('[otel] traces endpoint:', process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT);
console.log('[otel] log level:', process.env.OTEL_LOG_LEVEL);

const server = app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});

const shutdown = (signal: string): void => {
  console.log(`${signal} received, shutting down gracefully`);
  server.close(() => console.log('Server closed'));
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
