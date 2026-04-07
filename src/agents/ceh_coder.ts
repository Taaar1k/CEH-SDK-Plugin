import { StateManager } from '../core/StateManager';
import { FileOps } from '../core/FileOps';
import { CommandRunner } from '../core/CommandRunner';
import { traceAgentCall } from '../core/telemetry';
import { CehState, ErrorHistoryEntry } from '../core/types';

export class CehCoder {
  name = 'ceh_coder';
  description = 'Створює або редагує файл. Для кожної зміни потрібна гіпотеза (reason) та код (code).';

  constructor(
    private stateManager: StateManager,
    private fileOps: FileOps,
    private commandRunner: CommandRunner
  ) {}

  async call({
    file_path,
    action,
    search_string,
    new_code,
    reason
  }: {
    file_path: string;
    action: 'create_file' | 'replace_block' | 'append';
    search_string?: string;
    new_code: string;
    reason: string;
  }): Promise<string> {
    return traceAgentCall('coder', async () => {
      // Валідація
      if (!reason || reason.trim().length < 10) {
        return 'ПОМИЛКА: Поле "reason" обов\'язкове (мін. 10 символів). Поясни ЧОМУ ти робиш цю зміну.';
      }

      if (!new_code || new_code.trim().length === 0) {
        return 'ПОМИЛКА: Поле "new_code" порожнє. Передай код.';
      }

      if (action === 'replace_block' && (!search_string || search_string.trim().length === 0)) {
        return 'ПОМИЛКА: Для "replace_block" потрібен "search_string" — фрагмент коду який замінити.';
      }

      const state = this.stateManager.getState();
      state.last_fix_hypothesis = reason;

      try {
        this.applyCode(file_path, action, new_code, search_string);
        this.markFileCompleted(state, file_path);
        this.stateManager.updateState(state);

        return '[SYSTEM: Зміна застосована.]\n\n✅ Файл оновлено. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ.';
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);

        if (msg.includes('не знайдено в')) {
          return `ПОМИЛКА: ${msg}\nПорада: Використай ceh_researcher щоб прочитати файл і знайти точний фрагмент.`;
        }

        return `ПОМИЛКА: ${msg}`;
      }
    });
  }

  private applyCode(filePath: string, action: string, newCode: string, searchString?: string): void {
    if (action === 'create_file') {
      this.fileOps.writeFileSafe(filePath, newCode);
      return;
    }

    const currentContent = this.fileOps.readFileSafe(filePath);

    if (action === 'replace_block') {
      if (!currentContent.includes(searchString!)) {
        throw new Error(`Шматок коду для заміни не знайдено в ${filePath}. Спробуй точніший фрагмент.`);
      }
      this.fileOps.writeFileSafe(filePath, currentContent.replace(searchString!, newCode));
      return;
    }

    if (action === 'append') {
      this.fileOps.writeFileSafe(filePath, currentContent + '\n' + newCode);
      return;
    }

    throw new Error(`Невідома дія: ${action}`);
  }

  private markFileCompleted(state: CehState, filePath: string): void {
    const idx = state.file_plan.findIndex(f => f.path === filePath);
    if (idx >= 0) {
      state.file_plan[idx].status = 'completed';
    } else {
      state.file_plan.push({ path: filePath, status: 'completed' });
    }
  }
}
