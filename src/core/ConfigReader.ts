import * as fs from 'fs';
import * as path from 'path';

// Прибираємо залежність від yaml — конфіг простий, можна YAML парсити вручну
// або залишити yaml якщо вже в deps

let yaml: any;
try {
  yaml = require('yaml');
} catch {
  yaml = null;
}

const DEFAULT_CONFIG = {
  workspace_root: './workspace',
  allowed_commands: ['tsc', 'npm', 'node', 'pytest', 'npx'],
  agents_prompts: {} as Record<string, string>,
};

export class ConfigReader {
  private config: typeof DEFAULT_CONFIG;
  private readonly configPath: string;

  constructor(workspaceRoot: string) {
    this.configPath = path.join(workspaceRoot, '.ceh-config.yaml');
    this.config = this.loadConfig();
  }

  private loadConfig(): typeof DEFAULT_CONFIG {
    if (!fs.existsSync(this.configPath)) {
      console.warn(`⚠️ Конфіг не знайдено: ${this.configPath}. Використовую дефолтні значення.`);
      return { ...DEFAULT_CONFIG };
    }

    try {
      const configContent = fs.readFileSync(this.configPath, 'utf8');

      if (yaml) {
        const parsed = yaml.parse(configContent);
        return {
          workspace_root: parsed.workspace_root || DEFAULT_CONFIG.workspace_root,
          allowed_commands: parsed.allowed_commands || DEFAULT_CONFIG.allowed_commands,
          agents_prompts: parsed.agents_prompts || DEFAULT_CONFIG.agents_prompts,
        };
      } else {
        console.warn('⚠️ yaml пакет не знайдено. Використовую дефолтні значення.');
        return { ...DEFAULT_CONFIG };
      }
    } catch (e) {
      console.error(`❌ Помилка читання конфігу: ${e instanceof Error ? e.message : String(e)}. Дефолт.`);
      return { ...DEFAULT_CONFIG };
    }
  }

  public getWorkspaceRoot(): string {
    return this.config.workspace_root;
  }

  public getAllowedCommands(): string[] {
    return this.config.allowed_commands;
  }

  public getAgentPrompts(): Record<string, string> {
    return this.config.agents_prompts;
  }
}