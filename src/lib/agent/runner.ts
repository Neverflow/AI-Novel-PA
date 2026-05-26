import { spawn } from "node:child_process";
import type { AgentEvent, AgentInput } from "@/lib/agent/schema";
import { AgentEventSchema } from "@/lib/agent/schema";

export type RunAgentCliInput = {
  command: string;
  workingDir: string;
  timeoutMs: number;
  input: AgentInput;
};

export async function runAgentCli(config: RunAgentCliInput): Promise<AgentEvent[]> {
  const [binary, ...args] = config.command.split(" ");
  const child = spawn(binary, args, {
    cwd: config.workingDir,
    stdio: ["pipe", "pipe", "pipe"],
    env: process.env,
  });

  const events: AgentEvent[] = [];
  let stdoutBuffer = "";
  let stderrBuffer = "";
  let parseError: Error | null = null;
  const timeout = setTimeout(() => {
    child.kill("SIGTERM");
  }, config.timeoutMs);

  child.stdout.on("data", (chunk: Buffer) => {
    stdoutBuffer += chunk.toString("utf8");
    const lines = stdoutBuffer.split("\n");
    const lastLine = lines.pop();
    stdoutBuffer = lastLine ? lastLine : "";
    for (const line of lines) {
      if (line.trim().length === 0) {
        continue;
      }
      try {
        events.push(AgentEventSchema.parse(JSON.parse(line)));
      } catch (error) {
        parseError = error instanceof Error ? error : new Error(`Invalid Agent JSON event: ${line}`);
        child.kill("SIGTERM");
        return;
      }
    }
  });

  child.stderr.on("data", (chunk: Buffer) => {
    stderrBuffer += chunk.toString("utf8");
  });

  child.stdin.write(JSON.stringify(config.input));
  child.stdin.end();

  const exitCode = await new Promise<number | null>((resolve) => {
    child.on("close", resolve);
  });
  clearTimeout(timeout);

  if (parseError) {
    throw parseError;
  }

  if (stdoutBuffer.trim().length > 0) {
    events.push(AgentEventSchema.parse(JSON.parse(stdoutBuffer)));
  }

  if (exitCode !== 0) {
    throw new Error(`Agent exited with ${exitCode}: ${stderrBuffer.slice(0, 1000)}`);
  }

  return events;
}
