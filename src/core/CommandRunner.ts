import { exec } from 'child_process';

export class CommandRunner {
  private allowedCommands: string[];
  private defaultCwd: string;
  private timeoutMs: number;

  constructor(allowedCommands: string[], cwd: string = '.', timeoutMs: number = 30000) {
    this.allowedCommands = allowedCommands;
    this.defaultCwd = cwd;
    this.timeoutMs = timeoutMs;
  }

  runCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve) => {
      const cmdName = command.split(' ')[0];
      if (!this.allowedCommands.includes(cmdName)) {
        resolve({
          stdout: '',
          stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(', ')}`
        });
        return;
      }

      exec(command, {
        cwd: cwd || this.defaultCwd,
        timeout: this.timeoutMs,
        maxBuffer: 1024 * 1024, // 1MB
      }, (error, stdout, stderr) => {
        if (error && error.killed) {
          resolve({
            stdout: '',
            stderr: `TIMEOUT: Command '${command}' killed after ${this.timeoutMs}ms`
          });
          return;
        }
        resolve({ stdout, stderr });
      });
    });
  }
}
