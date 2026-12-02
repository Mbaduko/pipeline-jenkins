import { collectDefaultMetrics, Registry } from 'prom-client';

export const registry = new Registry();

registry.setDefaultLabels({ app: 'pipeline-jenkins' });

collectDefaultMetrics({ register: registry });
