import { PeriodicExportingMetricReader } from '@opentelemetry/sdk-metrics';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { HttpInstrumentation } from '@opentelemetry/instrumentation-http';
import { ExpressInstrumentation } from '@opentelemetry/instrumentation-express';
import { OTLPMetricExporter } from '@opentelemetry/exporter-metrics-otlp-http';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import {
  BatchSpanProcessor,
  // ConsoleSpanExporter
} from '@opentelemetry/sdk-trace';
// import { ConsoleMetricExporter } from '@opentelemetry/sdk-metrics';
// import { SimpleSpanProcessor } from '@opentelemetry/sdk-trace';

const telemetryEndpoints = [
  process.env.OTEL_EXPORTER_OTLP_TRACES_ENDPOINT,
  process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT,
];

const IGNORED_HOSTS = telemetryEndpoints
  .filter((url): url is string => Boolean(url))
  .map((url) => new URL(url).hostname);

const metricExporter = new OTLPMetricExporter();
const traceExporter = new OTLPTraceExporter()

// const consoleMetricExporter = new ConsoleMetricExporter()
// const consoleTraceExporter = new ConsoleSpanExporter()

// const consoleReader = new PeriodicExportingMetricReader({
//   exporter: consoleMetricExporter,
//   exportIntervalMillis: 15000,
//   exportTimeoutMillis: 15000,
// });

const metricReader = new PeriodicExportingMetricReader({
  exporter: metricExporter,
  exportIntervalMillis: 15000,
  exportTimeoutMillis: 15000,
});

const traceProcessor = new BatchSpanProcessor({
  exporter:traceExporter,
  maxExportBatchSize:20,
  maxQueueSize: 1000,
  scheduledDelayMillis: 15000
})


const sdk = new NodeSDK({
  metricReaders: [
    metricReader,
    // consoleReader
  ],
  spanProcessors: [
    traceProcessor,
    // new SimpleSpanProcessor({exporter:consoleTraceExporter})
  ],
  instrumentations: [
    new HttpInstrumentation({
      ignoreOutgoingRequestHook: (options) => {
        const host = options.hostname ?? options.host ?? '';
        return IGNORED_HOSTS.includes(host)
      }
    }),
    new ExpressInstrumentation()
  ],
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
