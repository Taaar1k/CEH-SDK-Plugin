"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.tracer = void 0;
exports.traceAgentCall = traceAgentCall;
const sdk_trace_node_1 = require("@opentelemetry/sdk-trace-node");
const resources_1 = require("@opentelemetry/resources");
const semantic_conventions_1 = require("@opentelemetry/semantic-conventions");
const provider = new sdk_trace_node_1.NodeTracerProvider({
    resource: (0, resources_1.resourceFromAttributes)({
        [semantic_conventions_1.SEMRESATTRS_SERVICE_NAME]: 'ceh-agent',
    }),
});
provider.register();
exports.tracer = provider.getTracer('ceh-agent');
// Огорнути кожен виклик агента
function traceAgentCall(agentName, callback) {
    return exports.tracer.startActiveSpan(`ceh.${agentName}`, async (span) => {
        try {
            const result = await callback();
            span.setStatus({ code: 0 }); // OK
            return result;
        }
        catch (error) {
            span.setStatus({ code: 2, message: error instanceof Error ? error.message : 'Unknown error' });
            throw error;
        }
        finally {
            span.end();
        }
    });
}
