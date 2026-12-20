import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { z } from "zod";

// 1. Define exact JSON format we want from Gemini
const TriageSchema = z.object({
  isCritical: z.boolean().describe("True if this is a code/server bug that needs a fix, false if it is just noise or user error"),
  category: z.string().describe("Short category like logic_bug, null_pointer, database, timeout, or noise"),
  reason: z.string().describe("One-line explanation of why it is or isn't critical"),
});

// 2. Setup Gemini model (free tier fast model)
const llm = new ChatGoogleGenerativeAI({
  model: "gemini-3.5-flash-lite", // <-- sirf yeh line change karo
  temperature: 0,
  apiKey: process.env.GEMINI_API_KEY,
});


// 3. The actual Node function that LangGraph calls
export async function triageNode(state) {
  const structuredLlm = llm.withStructuredOutput(TriageSchema);

  const prompt = `
    You are a Senior DevOps Triage Agent.
    Analyze this production error and decide if it requires an automated code fix.
    
    File: ${state.filePath}
    Error Log:
    ${state.errorLog}
  `;

  // Call Gemini
  const result = await structuredLlm.invoke(prompt);

  // Return ONLY the fields we want to update in SentinOpsState
  return {
    isCritical: result.isCritical,
    category: result.category,
    traceLogs: [
      `[Triage Agent] Critical: ${result.isCritical} | Category: ${result.category} | Reason: ${result.reason}`,
    ],
  };
}
