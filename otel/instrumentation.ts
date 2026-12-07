import { ConsoleMetricExporter, PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';

const metricExporter: ConsoleMetricExporter = new ConsoleMetricExporter();

const metricReader = new PeriodicExportingMetricReader({
  exporter: metricExporter,
  exportIntervalMillis: 5000,
  exportTimeoutMillis: 5000,
});

const sdk = new NodeSDK({
  metricReaders: [metricReader],
  instrumentations: [new HttpInstrumentation(), new ExpressInstrumentation()],
});

sdk.start();

// Only flush telemetry here; src/server.ts owns closing the server. Node exits once both are done.
const shutdown = () => {
  sdk
    .shutdown()
    .then(() => console.log('OpenTelemetry shut down'))
    .catch((err) => console.error('Error shutting down OpenTelemetry', err));
};

process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
