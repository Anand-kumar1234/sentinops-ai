import fs from "fs/promises";
import path from "path";
import os from "os";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function runSandboxTest(patchedCode, filePath) {
  // 1. OS ke temp folder mein ek safe temporary directory banao
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "sentinops-"));
  const fileName = path.basename(filePath);
  const targetFile = path.join(tempDir, fileName);

  try {
    // 2. AI ka naya code temp file mein save karo
    await fs.writeFile(targetFile, patchedCode, "utf-8");

    // 3. Node.js syntax check run karo (timeout: 5 sec safety ke liye)
    const { stdout, stderr } = await execAsync(`node --check "${targetFile}"`, {
      timeout: 5000,
    });

    return {
      passed: true,
      output: stdout || stderr || "Syntax & sandbox check passed!",
    };
  } catch (error) {
    // Agar code mein koi error hai toh exact error message wapas bhejo
    return {
      passed: false,
      output: error.stderr || error.message,
    };
  } finally {
    // 4. Kaam hone ke baad temp folder saaf (delete) kar do
    await fs.rm(tempDir, { recursive: true, force: true });
  }
}
