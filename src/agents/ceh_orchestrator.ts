import { StateManager } from '../core/StateManager';
import { ConfigReader } from '../core/ConfigReader';
import { GitManager } from '../core/GitManager';

export class CehOrchestrator {
  name = 'ceh_orchestrator';
  description = 'Приймає запит користувача. Ініціалізує нову задачу, робить git commit і передає керування архітектору.';

  constructor(
    private stateManager: StateManager,
    private configReader: ConfigReader
  ) {}

  async call({ user_request }: { user_request: string }): Promise<string> {
    // Ініціалізуємо Git, якщо ще не ініціалізований
    const gitManager = new GitManager(this.configReader.getWorkspaceRoot());
    await gitManager.initIfNeeded();
    
    // Робимо commit перед новою задачею (збереження поточного стану)
    await gitManager.commitCurrentState(`Auto-save before task: ${user_request.substring(0, 50)}...`);

    // Скидаємо стан на початковий
    this.stateManager.resetState();

    return '[SYSTEM: Ти Оркестратор. Твоя мета - розбити запит юзера на зрозумілу задачу (Task).]\n\nЗадача створена. Виклич ceh_architect для складання плану.';
  }
}

// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts