import { Octokit } from "@octokit/rest";

// GitHub API client setup
const octokit = new Octokit({
  auth: process.env.GITHUB_TOKEN,
});

// Function 1: GitHub repo se file ka actual code padhne ke liye
export async function fetchFileFromGitHub(filePath) {
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;

  const { data } = await octokit.repos.getContent({
    owner,
    repo,
    path: filePath,
  });

  // GitHub content Base64 format mein aata hai, use normal text banao
  const decodedContent = Buffer.from(data.content, "base64").toString("utf-8");

  return {
    content: decodedContent,
    sha: data.sha, // yeh baad mein file update/PR ke kaam aayega
  };
}
// Function 2: Naya branch banana, fixed code commit karna, aur PR open karna
export async function createPullRequest({ filePath, patchedCode, rootCause, incidentId }) {
  const owner = process.env.GITHUB_OWNER;
  const repo = process.env.GITHUB_REPO;

  // 1. Default branch (e.g., main) aur uska latest commit SHA nikalo
  const { data: repoData } = await octokit.repos.get({ owner, repo });
  const defaultBranch = repoData.default_branch;

  const { data: refData } = await octokit.git.getRef({
    owner,
    repo,
    ref: `heads/${defaultBranch}`,
  });

  // 2. Naya branch banao (taaki main branch directly kharab na ho)
  const newBranch = `sentinops-fix-${incidentId || Date.now()}`;
  await octokit.git.createRef({
    owner,
    repo,
    ref: `refs/heads/${newBranch}`,
    sha: refData.object.sha,
  });

  // 3. Purani file ka SHA nikalo (GitHub file update karne ke liye maangta hai)
  const { data: existingFile } = await octokit.repos.getContent({
    owner,
    repo,
    path: filePath,
    ref: defaultBranch,
  });

  // 4. Fixed code ko base64 mein badal kar naye branch par commit karo
  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: filePath,
    message: `fix: autonomous patch for ${filePath} by SentinOps AI`,
    content: Buffer.from(patchedCode, "utf-8").toString("base64"),
    sha: existingFile.sha,
    branch: newBranch,
  });

  // 5. Pull Request open karo
  const { data: pr } = await octokit.pulls.create({
    owner,
    repo,
    title: `[SentinOps AI] Auto-fix for ${filePath}`,
    head: newBranch,
    base: defaultBranch,
    body: `### Autonomous Incident Resolution\n\n**Root Cause Analysis:**\n${rootCause}\n\n---\n*Verified automatically in sandbox before opening this PR.*`,
  });

  return pr.html_url;
}
