import * as fs from 'fs';
import * as path from 'path';
import { CehState, FilePlanItem } from './types';

export class StateManager {
  private readonly statePath: string;

  constructor(workspaceRoot: string) {
    this.statePath = path.join(workspaceRoot, '.ceh-state.json');
  }

  public getState(): CehState {
    if (!fs.existsSync(this.statePath)) {
      return this.resetState();
    }

    const content = fs.readFileSync(this.statePath, 'utf8');
    try {
      return JSON.parse(content) as CehState;
    } catch (e) {
      console.error('Помилка парсингу .ceh-state.json, скидаю до початкового стану.');
      return this.resetState();
    }
  }

  public updateState(newState: CehState): void {
    const tempPath = this.statePath + '.tmp';

    try {
      fs.writeFileSync(tempPath, JSON.stringify(newState, null, 2), 'utf8');
      fs.renameSync(tempPath, this.statePath);
    } catch (e) {
      throw new Error(`Неможливо оновити стан: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  public resetState(): CehState {
    const initialState: CehState = {
      task_id: `ceh-${Date.now()}`,
      status: 'IN_PROGRESS',
      current_phase: 'INITIAL',
      definition_of_done: [],
      file_plan: [],
      iteration_count: 0,
      current_error_context: '',
    };

    this.updateState(initialState);
    return initialState;
  }
}
