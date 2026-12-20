export async function sendDiscordAlert({ filePath, prUrl, rootCause }) {
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (!webhookUrl) return false; // Optional hai, key na ho toh skip karo

  try {
    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `🚨 **SentinOps AI Auto-Fix Ready!**\n• **File:** \`${filePath}\`\n• **Root Cause:** ${rootCause}\n• **Review PR:** ${prUrl}`,
      }),
    });
    return true;
  } catch {
    return false;
  }
}
