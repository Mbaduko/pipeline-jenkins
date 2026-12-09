import pino from 'pino';

// Structured JSON logs; trace_id/span_id are added by the OpenTelemetry pino instrumentation
export const logger = pino({
  level: process.env.LOG_LEVEL ?? (process.env.NODE_ENV === 'test' ? 'silent' : 'info'),
});
