import { Agent, Llms } from "@hopline/sdk";

const agent = new Agent({
	providerId: "cline",
	modelId: Llms.HOPLINE_DEFAULT_MODEL_ID,
	apiKey: process.env.HOPLINE_API_KEY,
	maxIterations: 1,
});

agent.subscribe((event) => {
	if (event.type === "assistant-text-delta") {
		process.stdout.write(event.text);
	}
});

const result = await agent.run("Explain what an SDK is in two sentences.");
console.log(
	`\n\nDone (${result.iterations} iteration, ${result.usage.outputTokens} output tokens)`,
);
