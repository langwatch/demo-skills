import { Agent } from "@mastra/core/agent";
import { LangWatch } from "langwatch";
import { weatherTool } from "./tools/weather-tool.js";

const langwatch = new LangWatch({
  apiKey: process.env.LANGWATCH_API_KEY,
});

const prompt = await langwatch.prompts.get("weather-agent");

export const weatherAgent = new Agent({
  id: "weather-agent",
  name: "Weather Agent",
  instructions: prompt.compile().messages[0]!.content as string,
  model: prompt.model ?? "openai/gpt-5.2",
  tools: { weatherTool },
});
