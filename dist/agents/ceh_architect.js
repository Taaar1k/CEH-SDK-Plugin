"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehArchitect = void 0;
class CehArchitect {
    stateManager;
    name = 'ceh_architect';
    description = 'Аналізує запит і зберігає план файлів + критерії успіху (Definition of Done). Модель САМА вирішує які файли створити.';
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    async call({ proposed_file_plan, definition_of_done }) {
        // Валідація — модель передає план, ми перевіряємо
        if (!proposed_file_plan || proposed_file_plan.length === 0) {
            return 'ПОМИЛКА: proposed_file_plan порожній. Передай масив шляхів до файлів, які треба створити/змінити.';
        }
        if (!definition_of_done || definition_of_done.length === 0) {
            return 'ПОМИЛКА: definition_of_done порожній. Передай масив критеріїв успіху.';
        }
        // Валідуємо шляхи — мають виглядати як файли
        const invalidPaths = proposed_file_plan.filter(p => !p.includes('/') && !p.includes('.'));
        if (invalidPaths.length > 0) {
            return `ПОМИЛКА: Невалідні шляхи: ${invalidPaths.join(', ')}. Кожен шлях має містити директорію та розширення (напр. src/auth.ts).`;
        }
        // Зберігаємо план в стейт
        const state = this.stateManager.getState();
        state.file_plan = proposed_file_plan.map(p => ({ path: p, status: 'pending' }));
        state.definition_of_done = definition_of_done;
        state.current_phase = 'CODING';
        this.stateManager.updateState(state);
        const planList = proposed_file_plan.map(p => `- \`${p}\``).join('\n');
        const dodList = definition_of_done.map(d => `- ${d}`).join('\n');
        return `[SYSTEM: Ти Архітектор. План збережено в стейт.]

✅ План (${proposed_file_plan.length} файлів):\n${planList}\n\n🎯 Definition of Done:\n${dodList}\n\n➡️ Виклич ceh_coder для першого файлу: \`${proposed_file_plan[0]}\`\nАбо ceh_researcher, якщо треба спочатку вивчити існуючий код.`;
    }
}
exports.CehArchitect = CehArchitect;
