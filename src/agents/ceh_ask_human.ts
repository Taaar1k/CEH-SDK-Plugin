import { StateManager } from '../core/StateManager';

export class CehAskHuman {
  name = 'ceh_ask_human';
  description = 'Зупиняє виконання і запитує користувача про уточнення. Використовуй при зацикленні або коли потрібно отримати схвалення.';

  constructor(private stateManager: StateManager) {}

  async call({
    question_to_user,
    reason
  }: {
    question_to_user: string;
    reason: 'needs_approval' | 'fatal_error' | 'clarification';
  }): Promise<string> {
    // Оновлюємо стан на очікування
    const state = this.stateManager.getState();
    state.status = 'WAITING_FOR_USER';
    state.last_question_to_user = question_to_user;
    state.waiting_reason = reason;
    this.stateManager.updateState(state);

    // Повертаємо порожній рядок — плагін не відповідає автоматично, а чекає на ввід користувача
    return '';
  }
}

// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts