import * as Sentry from "@sentry/node"
import { registerOtel } from "@medusajs/medusa"
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http"

export function register() {
  const dsn = process.env.SENTRY_DSN

  if (!dsn) {
    return
  }

  registerOtel({
    serviceName: "runastore-backend",
    exporter: new OTLPTraceExporter(Sentry.getOtlpTracesEndpoint(dsn)),
    instrument: {
      http: true,
      workflows: true,
      query: true,
      db: true,
    },
  })

  Sentry.init({
    dsn,
    integrations: [Sentry.openTelemetryIntegration()],
  })
}
