"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandRunner = void 0;
const child_process_1 = require("child_process");
class CommandRunner {
    allowedCommands;
    defaultCwd;
    timeoutMs;
    constructor(allowedCommands, cwd = '.', timeoutMs = 30000) {
        this.allowedCommands = allowedCommands;
        this.defaultCwd = cwd;
        this.timeoutMs = timeoutMs;
    }
    runCommand(command, cwd) {
        return new Promise((resolve) => {
            const cmdName = command.split(' ')[0];
            if (!this.allowedCommands.includes(cmdName)) {
                resolve({
                    stdout: '',
                    stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(', ')}`
                });
                return;
            }
            (0, child_process_1.exec)(command, {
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
exports.CommandRunner = CommandRunner;
