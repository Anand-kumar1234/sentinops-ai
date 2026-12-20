import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import { fetchFileFromGitHub } from "../../tools/githubTool.js";

// Strict JSON format for Root Cause Analysis
const InvestigatorSchema = z.object({
  rootCause: z.string().describe("Clear explanation of why the bug is happening and on which line"),
  fixStrategy: z.string().describe("Short step-by-step plan on how to fix this bug"),
});

const llm = new ChatGoogleGenerativeAI({
   model: "gemini-3.5-flash-lite",
  temperature: 0,
  apiKey: process.env.GEMINI_API_KEY,
});

export async function investigatorNode(state) {
  try {
    // Step 1: Tool use - GitHub se asli file ka code lao
    const { content: originalCode } = await fetchFileFromGitHub(state.filePath);

    // Step 2: Gemini se Root Cause nikalwao
    const structuredLlm = llm.withStructuredOutput(InvestigatorSchema);

    const prompt = `
      You are a Senior Software Investigator Agent.
      Find the exact root cause of this production bug using the source code below.

      File Path: ${state.filePath}
      Error Log:
      ${state.errorLog}

      Source Code:
      ${originalCode}
    `;

    const result = await structuredLlm.invoke(prompt);

    // Step 3: State update karo (originalCode aur rootCause save hoga)
    return {
      originalCode,
      rootCause: `${result.rootCause} | Plan: ${result.fixStrategy}`,
      traceLogs: [
        `[Investigator Agent] Fetched ${state.filePath} from GitHub. Root Cause: ${result.rootCause}`,
      ],
    };
  } catch (error) {
    // Guardrail: Agar GitHub file na mile ya API fail ho
    return {
      rootCause: `Failed to investigate: ${error.message}`,
      traceLogs: [`[Investigator Agent] ERROR: ${error.message}`],
    };
  }
}
