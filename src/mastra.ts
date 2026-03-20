import { Mastra } from "@mastra/core";
import { Observability } from "@mastra/observability";
import { OtelExporter } from "@mastra/otel-exporter";
import { PinoLogger } from "@mastra/loggers";
import { LibSQLStore } from "@mastra/libsql";
import { weatherAgent } from "./agent.js";

export const mastra = new Mastra({
  agents: { weatherAgent },
  storage: new LibSQLStore({ id: "weather-agent", url: ":memory:" }),
  logger: new PinoLogger({ name: "mastra", level: "info" }),
  observability: new Observability({
    configs: {
      langwatch: {
        serviceName: "weather-agent",
        exporters: [
          new OtelExporter({
            provider: {
              custom: {
                endpoint: "https://app.langwatch.ai/api/otel/v1/traces",
                headers: {
                  Authorization: `Bearer ${process.env.LANGWATCH_API_KEY}`,
                },
              },
            },
          }),
        ],
      },
    },
  }),
});
