import * as fs from 'fs';
import * as path from 'path';
import yaml from 'yaml';

export class ConfigReader {
  private config: any;
  private readonly configPath: string;

  constructor(workspaceRoot: string) {
    this.configPath = path.join(workspaceRoot, '.ceh-config.yaml');
    this.loadConfig();
  }

  private loadConfig(): void {
    if (!fs.existsSync(this.configPath)) {
      throw new Error(`Файл конфігурації не знайдено: ${this.configPath}`);
    }

    const configContent = fs.readFileSync(this.configPath, 'utf8');
    this.config = yaml.parse(configContent);

    if (!this.config.workspace_root || !this.config.allowed_commands || !this.config.agents_prompts) {
      throw new Error('Некоректний .ceh-config.yaml: відсутні обов’язкові поля');
    }
  }

  public getWorkspaceRoot(): string {
    return this.config.workspace_root;
  }

  public getAllowedCommands(): string[] {
    return this.config.allowed_commands;
  }

  public getAgentPrompts(): Record<string, string> {
    return this.config.agents_prompts || {};
  }
}