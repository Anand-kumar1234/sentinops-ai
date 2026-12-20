import { StateGraph, START, END } from "@langchain/langgraph";
import { SentinOpsState } from "./state.js";
import { triageNode } from "./agents/triage.js";
import { investigatorNode } from "./agents/investigator.js";
import { patcherNode } from "./agents/patcher.js";
import { releaseNode } from "./agents/release.js";

const MAX_RETRIES = Number(process.env.MAX_RETRIES) || 3;

// Decision after Triage Agent
function routeAfterTriage(state) {
  if (!state.isCritical) {
    return END;
  }
  return "investigator";
}

// Self-Healing Loop Decision after Patcher & Sandbox Test
function routeAfterPatcher(state) {
  if (state.testPassed) {
    return "release";
  }
  if (state.retryCount < MAX_RETRIES) {
    return "patcher"; // Test fail hua aur retries bache hain -> wapas fix karo
  }
  // Max retries hit -> safely stop (infinite loop guardrail)
  return END;
}

export function buildSentinOpsGraph() {
  const workflow = new StateGraph(SentinOpsState)
    .addNode("triage", triageNode)
    .addNode("investigator", investigatorNode)
    .addNode("patcher", patcherNode)
    .addNode("release", releaseNode)

    .addEdge(START, "triage")
    .addConditionalEdges("triage", routeAfterTriage)
    .addEdge("investigator", "patcher")
    .addConditionalEdges("patcher", routeAfterPatcher)
    .addEdge("release", END);

  return workflow.compile();
}
