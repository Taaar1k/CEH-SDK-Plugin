import { StateManager } from '../core/StateManager';

export class CehAskHuman {
  name = 'ceh_ask_human';
  description = 'Зупиняє виконання і запитує користувача.';

  constructor(private stateManager: StateManager) {}

  async call({
    question_to_user,
    reason
  }: {
    question_to_user: string;
    reason: 'needs_approval' | 'fatal_error' | 'clarification';
  }): Promise<string> {
    const state = this.stateManager.getState();
    state.status = 'WAITING_FOR_USER';
    state.last_question_to_user = question_to_user;
    state.waiting_reason = reason;
    this.stateManager.updateState(state);

    const emoji = reason === 'fatal_error' ? '🛑' : reason === 'needs_approval' ? '🤔' : '❓';

    return `${emoji} ЗУПИНЕНО. Чекаю відповіді користувача.\n\nПитання: ${question_to_user}\nПричина: ${reason}`;
  }
}
