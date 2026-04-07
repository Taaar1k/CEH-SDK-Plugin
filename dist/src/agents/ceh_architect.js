"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehArchitect = void 0;
class CehArchitect {
    stateManager;
    name = 'ceh_architect';
    description = 'Створює план файлів та Definition of Done на основі запиту. Без реалізації.';
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    async call({ proposed_file_plan, definition_of_done }) {
        // Оновлюємо стан з планом файлів і DoD
        const state = this.stateManager.getState();
        state.file_plan = proposed_file_plan.map(path => ({ path, status: 'pending' }));
        state.definition_of_done = definition_of_done;
        state.current_phase = 'CODING'; // Переходимо до кодування
        this.stateManager.updateState(state);
        return '[SYSTEM: Ти Архітектор. Створюй структури БД, API контракти та file_plan. Без реалізації.]\n\nПлан затверджено. Починай роботу: виклич ceh_coder для першого файлу, або ceh_researcher, якщо треба вивчити існуючий код.';
    }
}
exports.CehArchitect = CehArchitect;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
