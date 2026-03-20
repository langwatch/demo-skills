import "dotenv/config";
import { LangWatch } from "langwatch";
import { mastra } from "./mastra.js";

const langwatch = new LangWatch();

// Dataset: realistic weather queries this agent would encounter in production
const dataset = [
  // Standard weather queries in English — various cities worldwide
  { input: "What's the weather like in Madrid?" },
  { input: "Tell me the weather in Tokyo" },
  { input: "How's the weather in São Paulo?" },
  { input: "What are the conditions in New York right now?" },
  { input: "Weather in London please" },
  { input: "Is it cold in Moscow?" },
  { input: "How hot is it in Dubai?" },
  { input: "What's the temperature in Sydney?" },

  // Queries in Spanish — users may write in the agent's response language
  { input: "¿Cómo está el clima en Buenos Aires?" },
  { input: "¿Qué tiempo hace en Ciudad de México?" },
  { input: "¿Llueve en Bogotá?" },
  { input: "¿Cuál es la temperatura en Barcelona?" },

  // Specific weather aspects — agent should still include full details
  { input: "Is it windy in Chicago?" },
  { input: "What's the humidity like in Miami?" },

  // No location provided — agent should ask for one
  { input: "What's the weather like?" },
  { input: "¿Qué tiempo hace hoy?" },
];

async function main() {
  const agent = mastra.getAgent("weatherAgent");
  const evaluation = await langwatch.experiments.init(
    "weather-agent-evaluation"
  );

  await evaluation.run(
    dataset,
    async ({ item, index }) => {
      const response = await agent.generate(item.input);
      const output = response.text;

      // Response Relevancy — does the output actually address the weather question?
      await evaluation.evaluate("evaluators/response-relevancy-vtw2a", {
        index,
        data: { input: item.input, output },
      });
    },
    { concurrency: 2 }
  );
}

main();
