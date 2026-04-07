"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehAskHuman = void 0;
class CehAskHuman {
    stateManager;
    name = 'ceh_ask_human';
    description = 'Зупиняє виконання і запитує користувача про уточнення. Використовуй при зацикленні або коли потрібно отримати схвалення.';
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    async call({ question_to_user, reason }) {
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
exports.CehAskHuman = CehAskHuman;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
