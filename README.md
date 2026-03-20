# Demo Skills

A weather agent built with [Mastra](https://mastra.ai) and instrumented with [LangWatch](https://langwatch.ai) for observability, prompt management, evaluations, and scenario testing.

Companion repo for the webinar **Automating Evals and Scenarios with Claude Code, Skills & LangWatch MCP**.

## What's Inside

- **Weather Agent** — A Mastra agent that fetches live weather data via Open-Meteo and always responds in Spanish
- **Prompt Management** — System prompt versioned and pulled from LangWatch platform
- **Observability** — OpenTelemetry tracing exported to LangWatch
- **Evaluations** — Batch experiment testing language detection, response relevancy, completeness, and conciseness across 16 queries
- **Scenario Tests** — 8 simulation-based tests using `@langwatch/scenario` covering happy path, multi-turn conversations, tool usage verification, and edge cases

## Prerequisites

- Node.js >= 18
- An [OpenAI API key](https://platform.openai.com/api-keys)
- A [LangWatch API key](https://app.langwatch.ai)

## Setup

```bash
# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your API keys
```

Pull the prompt from LangWatch:

```bash
npx langwatch prompts pull
```

## Usage

### Run the agent

```bash
npm start
```

### Run evaluations

```bash
npm run experiment
```

### Run scenario tests

```bash
npm test
```

## Project Structure

```
src/
├── agent.ts                 # Weather agent definition with LangWatch prompt
├── mastra.ts                # Mastra framework setup with observability
├── index.ts                 # Entry point — runs a single query
├── experiment.ts            # Batch evaluation with 16 test cases
├── weather-agent.test.ts    # 8 scenario tests (vitest + @langwatch/scenario)
└── tools/
    └── weather-tool.ts      # Open-Meteo weather data tool
```

## How This Was Built

This project was built live during the webinar using [LangWatch Skills](https://langwatch.ai/docs/skills/code-prompts) with Claude Code:

1. **Instrument the agent** — `npx skills add langwatch/skills/tracing`, then `/tracing`
2. **Version prompts** — `npx skills add langwatch/skills/prompts`, then `/prompts`
3. **Set up evaluations** — `npx skills add langwatch/skills/evaluations`, then `/evaluations`
4. **Write scenario tests** — `npx skills add langwatch/skills/scenarios`, then `/scenarios`

Or do all at once: `npx skills add langwatch/skills/level-up`, then `/level-up`

## Links

- [LangWatch Docs](https://langwatch.ai/docs)
- [Skills & Code Prompts](https://langwatch.ai/docs/skills/code-prompts)
- [Scenario Documentation](https://langwatch.ai/scenario)
- [LangWatch GitHub](https://github.com/langwatch/langwatch)
- [This Repo](https://github.com/langwatch/demo-skills)
