"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehAskHuman = void 0;
class CehAskHuman {
    stateManager;
    name = 'ceh_ask_human';
    description = 'Зупиняє виконання і запитує користувача.';
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    async call({ question_to_user, reason }) {
        const state = this.stateManager.getState();
        state.status = 'WAITING_FOR_USER';
        state.last_question_to_user = question_to_user;
        state.waiting_reason = reason;
        this.stateManager.updateState(state);
        const emoji = reason === 'fatal_error' ? '🛑' : reason === 'needs_approval' ? '🤔' : '❓';
        return `${emoji} ЗУПИНЕНО. Чекаю відповіді користувача.\n\nПитання: ${question_to_user}\nПричина: ${reason}`;
    }
}
exports.CehAskHuman = CehAskHuman;
