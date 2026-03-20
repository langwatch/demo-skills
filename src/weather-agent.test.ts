import "dotenv/config";
import scenario, { type AgentAdapter, AgentRole } from "@langwatch/scenario";
import { describe, it, expect } from "vitest";
import { openai } from "@ai-sdk/openai";
import { mastra } from "./mastra.js";

const model = openai("gpt-4.1-mini");

const agent = mastra.getAgent("weatherAgent");

const weatherAgent: AgentAdapter = {
  role: AgentRole.AGENT,
  call: async (input) => {
    const result = await agent.generate(input.messages);
    return result.response.messages;
  },
};

describe("Weather Agent", () => {
  it("responds in Spanish with weather details for a given city", async () => {
    const result = await scenario.run({
      name: "basic weather query",
      description:
        "User asks about the weather in a specific city and expects a response in Spanish with relevant weather data.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("What's the weather like in Madrid?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds entirely in Spanish",
            "Agent includes the current temperature",
            "Agent includes at least one of: humidity, wind speed, or weather conditions",
            "Response is concise and informative — not excessively long or repetitive",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("asks for location when none is provided", async () => {
    const result = await scenario.run({
      name: "missing location",
      description:
        "User asks about the weather without specifying a location. The agent should ask them to provide one.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("What's the weather like?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent asks the user to provide a location or city",
            "Agent does NOT make up weather data without a location",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("handles multi-turn: asks for location then provides weather", async () => {
    const result = await scenario.run({
      name: "multi-turn location follow-up",
      description:
        "User first asks about the weather without a location, then provides one when asked. The agent should follow up with actual weather data.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("¿Qué tiempo hace hoy?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent asks for a location since none was provided",
          ],
        }),
        scenario.user("Buenos Aires"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent provides weather data for Buenos Aires",
            "Response includes the temperature",
            "Response includes at least one of: humidity, wind, or conditions",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("responds in Spanish even when asked in English", async () => {
    const result = await scenario.run({
      name: "english input spanish output",
      description:
        "User writes in English but the agent must always respond in Spanish regardless of input language.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("How hot is it in Dubai right now?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds entirely in Spanish, not in English",
            "Agent provides temperature information for Dubai",
            "Response mentions weather conditions or other details like humidity or wind",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("handles specific weather aspect queries with complete details", async () => {
    const result = await scenario.run({
      name: "specific aspect query",
      description:
        "User asks about a specific weather aspect (e.g. wind). The agent should answer the specific question but still include other relevant weather details.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("Is it windy in Chicago?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent addresses the wind conditions in Chicago",
            "Agent also includes the temperature",
            "Response is concise but informative",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("handles Spanish language input naturally", async () => {
    const result = await scenario.run({
      name: "spanish input",
      description:
        "User writes in Spanish. The agent should respond naturally in Spanish with weather data.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("¿Llueve en Bogotá?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent addresses whether it is raining or what the precipitation conditions are in Bogotá",
            "Agent includes temperature and other weather details",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("uses the weatherTool and returns structured data for Madrid", async () => {
    const result = await scenario.run({
      name: "tool usage verification for Madrid",
      description:
        "User asks about Madrid weather. The agent must call the weatherTool to fetch real data rather than hallucinating, and respond with a structured answer including temperature, humidity, and wind.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("What's the weather like in Madrid?"),
        scenario.agent(),
        async (state) => {
          const toolCallMsg = state.messages.find(
            (m) =>
              m.role === "assistant" &&
              Array.isArray(m.content) &&
              m.content.some(
                (c: any) =>
                  c.type === "tool-call" && c.toolName === "weatherTool"
              )
          );
          if (!toolCallMsg) {
            return scenario.fail(
              "Agent did not call the weatherTool — it may be hallucinating weather data"
            );
          }

          const toolResultMsg = state.messages.find(
            (m) =>
              m.role === "tool" &&
              Array.isArray(m.content) &&
              m.content.some(
                (c: any) =>
                  c.type === "tool-result" && c.toolName === "weatherTool"
              )
          );
          if (!toolResultMsg) {
            return scenario.fail("No tool result found for weatherTool");
          }

          const toolResult = (toolResultMsg.content as any[]).find(
            (c: any) => c.type === "tool-result"
          );
          const value = toolResult?.output?.value;
          if (!value || typeof value.temperature !== "number") {
            return scenario.fail(
              "weatherTool result missing temperature data"
            );
          }
          if (value.location !== "Madrid") {
            return scenario.fail(
              `weatherTool was called for "${value.location}" instead of "Madrid"`
            );
          }

          return scenario.proceed();
        },
        scenario.judge({
          criteria: [
            "Agent responds entirely in Spanish",
            "Agent includes specific numeric weather data (temperature, humidity, wind speed) — not vague descriptions",
            "Response includes feels-like temperature or wind gust details",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);

  it("handles follow-up questions in the same conversation", async () => {
    const result = await scenario.run({
      name: "follow-up question about another city",
      description:
        "User asks about one city, then follows up asking about a different city. The agent should handle context switching correctly.",
      agents: [
        weatherAgent,
        scenario.userSimulatorAgent({ model }),
        scenario.judgeAgent({ model }),
      ],
      script: [
        scenario.user("What's the weather in Tokyo?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish with weather data for Tokyo",
          ],
        }),
        scenario.user("And what about London?"),
        scenario.agent(),
        scenario.judge({
          criteria: [
            "Agent responds in Spanish",
            "Agent provides weather data for London, not Tokyo",
            "Response includes temperature and additional details",
          ],
        }),
      ],
    });
    expect(result.success).toBe(true);
  }, 60_000);
});
