import { exec } from 'child_process';

export class CommandRunner {
  private allowedCommands: string[];

  constructor(allowedCommands: string[]) {
    this.allowedCommands = allowedCommands;
  }

  runCommand(command: string): Promise<{ stdout: string; stderr: string }> {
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

      exec(command, (error, stdout, stderr) => {
        if (error) {
          resolve({ stdout, stderr }); // Не викидаємо помилку — QA має її обробити
          return;
        }
        resolve({ stdout, stderr });
      });
    });
  }
}