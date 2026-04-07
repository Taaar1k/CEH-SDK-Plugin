"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CommandRunner = void 0;
const child_process_1 = require("child_process");
class CommandRunner {
    allowedCommands;
    constructor(allowedCommands) {
        this.allowedCommands = allowedCommands;
    }
    runCommand(command) {
        return new Promise((resolve, reject) => {
            // Перевіряємо, чи команда дозволена
            const cmdName = command.split(' ')[0];
            if (!this.allowedCommands.includes(cmdName)) {
                resolve({
                    stdout: '',
                    stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(', ')}`
                });
                return;
            }
            (0, child_process_1.exec)(command, (error, stdout, stderr) => {
                if (error) {
                    resolve({ stdout, stderr }); // Не викидаємо помилку — QA має її обробити
                    return;
                }
                resolve({ stdout, stderr });
            });
        });
    }
}
exports.CommandRunner = CommandRunner;
