"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehCoder = void 0;
class CehCoder {
    stateManager;
    fileOps;
    name = 'ceh_coder';
    description = 'Хірургічно редагує або створює файл. Обов’язково вказуйте гіпотезу, чому ця зміна виправить помилку.';
    constructor(stateManager, fileOps) {
        this.stateManager = stateManager;
        this.fileOps = fileOps;
    }
    async call({ file_path, action, fix_hypothesis, search_string, new_code }) {
        // Перевірка: чи є гіпотеза
        if (!fix_hypothesis || fix_hypothesis.trim().length < 10) {
            return 'ПОМИЛКА: Поле "fix_hypothesis" обов’язкове і має бути детальним (мінімум 10 символів).';
        }
        // Записуємо гіпотезу в стан — це важливо для аналізу під час зациклення
        const state = this.stateManager.getState();
        state.last_fix_hypothesis = fix_hypothesis;
        this.stateManager.updateState(state);
        try {
            if (action === 'create_file') {
                // Створюємо файл, якщо його немає
                this.fileOps.writeFileSafe(file_path, new_code);
                // Оновлюємо план: відмічаємо файл як завершений
                const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
                if (fileIndex >= 0) {
                    state.file_plan[fileIndex].status = 'completed';
                }
                else {
                    state.file_plan.push({ path: file_path, status: 'completed' });
                }
                this.stateManager.updateState(state);
                return '[SYSTEM: Ти Senior Розробник. Пиши мінімалістичний код. Роби точні точкові заміни.]\n\nФайл створено та відзначений як завершений у плані. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ. Не пиши текст юзеру!';
            }
            if (action === 'replace_block') {
                // Читаємо файл
                const currentContent = this.fileOps.readFileSafe(file_path);
                // Перевіряємо, чи знайдено шаблон
                if (!currentContent.includes(search_string)) {
                    return `ПОМИЛКА: Шматок коду для заміни не знайдено в ${file_path}. Спробуй використати більший або точніший фрагмент.\nТвоя гіпотеза: ${fix_hypothesis}`;
                }
                // Застосовуємо зміну
                const updatedContent = currentContent.replace(search_string, new_code);
                this.fileOps.writeFileSafe(file_path, updatedContent);
                // Оновлюємо план
                const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
                if (fileIndex >= 0) {
                    state.file_plan[fileIndex].status = 'completed';
                }
                else {
                    state.file_plan.push({ path: file_path, status: 'completed' });
                }
                this.stateManager.updateState(state);
                return '[SYSTEM: Ти Senior Розробник. Пиши мінімалістичний код. Роби точні точкові заміни.]\n\nЗміна застосована. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ. Не пиши текст юзеру!';
            }
            if (action === 'append') {
                const currentContent = this.fileOps.readFileSafe(file_path);
                const updatedContent = currentContent + '\n' + new_code;
                this.fileOps.writeFileSafe(file_path, updatedContent);
                // Оновлюємо план — вважаємо, що додавання завершене
                const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
                if (fileIndex >= 0) {
                    state.file_plan[fileIndex].status = 'completed';
                }
                else {
                    state.file_plan.push({ path: file_path, status: 'completed' });
                }
                this.stateManager.updateState(state);
                return '[SYSTEM: Ти Senior Розробник. Пиши мінімалістичний код. Роби точні точкові заміни.]\n\nКод додано. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ. Не пиши текст юзеру!';
            }
            return 'ПОМИЛКА: Невідома дія.';
        }
        catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return `ПОМИЛКА під час редагування файлу: ${msg}`;
        }
    }
}
exports.CehCoder = CehCoder;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
