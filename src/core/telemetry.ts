import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { resourceFromAttributes, Resource } from '@opentelemetry/resources';
import { SEMRESATTRS_SERVICE_NAME } from '@opentelemetry/semantic-conventions';

const provider = new NodeTracerProvider({
  resource: resourceFromAttributes({
    [SEMRESATTRS_SERVICE_NAME]: 'ceh-agent',
  }),
});

provider.register();

export const tracer = provider.getTracer('ceh-agent');

// Огорнути кожен виклик агента
export function traceAgentCall(agentName: string, callback: () => Promise<any>) {
  return tracer.startActiveSpan(`ceh.${agentName}`, async (span) => {
    try {
      const result = await callback();
      span.setStatus({ code: 0 }); // OK
      return result;
    } catch (error) {
      span.setStatus({ code: 2, message: error instanceof Error ? error.message : 'Unknown error' });
      throw error;
    } finally {
      span.end();
    }
  });
}