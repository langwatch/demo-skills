import "dotenv/config";
import { mastra } from "./mastra.js";

async function main() {
  const agent = mastra.getAgent("weatherAgent");
  const response = await agent.generate(
    "What's the weather like in Amsterdam?"
  );
  console.log(response.text);
}

main();
