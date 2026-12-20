import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";
import { runSandboxTest } from "../../tools/sandBoxTool.js";

// Strict JSON format for Patcher
const PatcherSchema = z.object({
  patchedCode: z.string().describe("Complete fixed source code of the file without markdown backticks"),
  explanation: z.string().describe("One-line summary of what was changed to fix the bug"),
});

const llm = new ChatGoogleGenerativeAI({
   model: "gemini-3.5-flash-lite",
  temperature: 0,
  apiKey: process.env.GEMINI_API_KEY,
});

export async function patcherNode(state) {
  const attempt = state.retryCount + 1;
  const structuredLlm = llm.withStructuredOutput(PatcherSchema);

  // Agar pichla test fail hua tha, toh error feedback prompt mein jodo
  const retryFeedback =
    state.retryCount > 0
      ? `\nPREVIOUS ATTEMPT FAILED!\nTest Error:\n${state.testOutput}\nFix this error carefully in your new code.`
      : "";

  const prompt = `
    You are a Senior Software Engineer Patcher Agent.
    Fix the bug in the source code below based on the Root Cause Analysis.
    Return the COMPLETE working file code (do not skip any lines).

    File Path: ${state.filePath}
    Root Cause & Plan: ${state.rootCause}
    ${retryFeedback}

    Original Code:
    ${state.originalCode}
  `;

  // 1. Gemini se fix generate karwao
  const result = await structuredLlm.invoke(prompt);

  // 2. Tool use: Naye code ko Sandbox mein test karo
  const testResult = await runSandboxTest(result.patchedCode, state.filePath);

  // 3. State update karo
  return {
    patchedCode: result.patchedCode,
    testPassed: testResult.passed,
    testOutput: testResult.output,
    retryCount: attempt,
    traceLogs: [
      `[Patcher Agent | Attempt ${attempt}] ${testResult.passed ? "PASSED ✅" : "FAILED ❌"} | ${result.explanation}`,
    ],
  };
}
