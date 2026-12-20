import { createPullRequest } from "../../tools/githubTool.js";
import { sendDiscordAlert } from "../../tools/notifyTool.js";

export async function releaseNode(state) {
  try {
    // 1. GitHub par PR open karo
    const prUrl = await createPullRequest({
      filePath: state.filePath,
      patchedCode: state.patchedCode,
      rootCause: state.rootCause,
      incidentId: state.incidentId,
    });

    // 2. Discord par team ko alert bhejo (optional)
    const notified = await sendDiscordAlert({
      filePath: state.filePath,
      prUrl,
      rootCause: state.rootCause,
    });

    return {
      prUrl,
      traceLogs: [
        `[Release Agent] PR created: ${prUrl}${notified ? " | Discord alert sent." : ""}`,
      ],
    };
  } catch (error) {
    return {
      traceLogs: [`[Release Agent] ERROR creating PR: ${error.message}`],
    };
  }
}
