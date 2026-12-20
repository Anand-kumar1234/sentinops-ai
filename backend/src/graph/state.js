import { Annotation } from "@langchain/langgraph";

export const SentinOpsState = Annotation.Root({
  // 1. Input error payload (jo webhook ya dashboard se aayega)
  incidentId: Annotation({ reducer: (_, y) => y, default: () => "" }),
  errorLog: Annotation({ reducer: (_, y) => y, default: () => "" }),
  filePath: Annotation({ reducer: (_, y) => y, default: () => "" }),

  // 2. Triage Agent output
  isCritical: Annotation({ reducer: (_, y) => y, default: () => false }),
  category: Annotation({ reducer: (_, y) => y, default: () => "unknown" }),

  // 3. Investigator Agent output
  originalCode: Annotation({ reducer: (_, y) => y, default: () => "" }),
  rootCause: Annotation({ reducer: (_, y) => y, default: () => "" }),

  // 4. Patcher & Sandbox loop output
  patchedCode: Annotation({ reducer: (_, y) => y, default: () => "" }),
  testPassed: Annotation({ reducer: (_, y) => y, default: () => false }),
  testOutput: Annotation({ reducer: (_, y) => y, default: () => "" }),
  retryCount: Annotation({ reducer: (_, y) => y, default: () => 0 }),

  // 5. Release Agent output
  prUrl: Annotation({ reducer: (_, y) => y, default: () => "" }),

  // 6. Live trace logs for Dashboard (yeh overwrite nahi hoga, list mein judega)
  traceLogs: Annotation({
    reducer: (prev, next) => prev.concat(next),
    default: () => [],
  }),
});
