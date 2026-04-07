"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehCoder = void 0;
const telemetry_1 = require("../core/telemetry");
class CehCoder {
    stateManager;
    fileOps;
    commandRunner;
    name = 'ceh_coder';
    description = 'Хірургічно редагує або створює файл. Обов’язково використовуй new_hypotheses з детальними гіпотезами.';
    constructor(stateManager, fileOps, commandRunner) {
        this.stateManager = stateManager;
        this.fileOps = fileOps;
        this.commandRunner = commandRunner;
    }
    async call({ file_path, action, fix_hypothesis, search_string, new_code, new_hypotheses }) {
        return (0, telemetry_1.traceAgentCall)('coder', async () => {
            const state = this.stateManager.getState();
            // Якщо є нова схема з гіпотезами — працюємо через неї
            if (new_hypotheses && new_hypotheses.length > 0) {
                // Завантажуємо історію помилок для підказок
                const history = await this.loadErrorHistory();
                for (const hypothesis of new_hypotheses) {
                    try {
                        // Якщо ця сама помилка вже була — додаємо її рішення як першу гіпотезу
                        const errorContext = state.current_error_context;
                        if (errorContext && history.length > 0) {
                            const knownSolution = history.find(h => errorContext.includes(h.error_type));
                            if (knownSolution) {
                                hypothesis.reason = `Раніше ця ж помилка була в файлі ${knownSolution.file_pattern} — використовуємо той самий фікс.`;
                                hypothesis.code = knownSolution.solution;
                            }
                        }
                        // Застосовуємо код
                        if (action === 'create_file') {
                            this.fileOps.writeFileSafe(file_path, hypothesis.code);
                        }
                        else if (action === 'replace_block') {
                            const currentContent = this.fileOps.readFileSafe(file_path);
                            const updatedContent = currentContent.replace(search_string, hypothesis.code);
                            this.fileOps.writeFileSafe(file_path, updatedContent);
                        }
                        else if (action === 'append') {
                            const currentContent = this.fileOps.readFileSafe(file_path);
                            const updatedContent = currentContent + '\n' + hypothesis.code;
                            this.fileOps.writeFileSafe(file_path, updatedContent);
                        }
                        // Оновлюємо статус файлу в плані
                        const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
                        if (fileIndex >= 0) {
                            state.file_plan[fileIndex].status = 'completed';
                        }
                        else {
                            state.file_plan.push({ path: file_path, status: 'completed' });
                        }
                        this.stateManager.updateState(state);
                        // Викликаємо QA для перевірки — це ключовий крок!
                        const qaResult = await this.commandRunner.runCommand('tsc --noEmit');
                        if (!qaResult.stderr && !qaResult.stdout.includes('error') && !qaResult.stdout.includes('ERROR')) {
                            // Успіх! Зберігаємо рішення в історії
                            this.addToErrorHistory({
                                error_type: 'Fixed by hypothesis',
                                solution: hypothesis.reason,
                                file_pattern: file_path,
                                commit_hash: state.last_commit_hash || 'unknown'
                            });
                            return '[SYSTEM: Ти Senior Розробник. Пиши мінімалістичний код. Роби точні точкові заміни.]\n\nЗміна застосована та підтверджена QA. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ (вона поверне успіх). Не пиши текст юзеру!';
                        }
                    }
                    catch (err) {
                        // Якщо помилка — продовжуємо наступну гіпотезу
                        continue;
                    }
                }
                // Якщо всі гіпотези невдали — збільшуємо лічильник і повертаємо помилку
                state.iteration_count = (state.iteration_count || 0) + 1;
                this.stateManager.updateState(state);
                return `❌ Усі гіпотези невдали. Спроба ${state.iteration_count}/5. Виклич ceh_qa, щоб отримати детальну помилку.`;
            }
            // ПІДТРИМКА ЗАСТАРІЛОЇ СХЕМИ — для зворотної сумісності (випадково залишилось з v5.0)
            if (!fix_hypothesis || fix_hypothesis.trim().length < 10) {
                return 'ПОМИЛКА: Поле "fix_hypothesis" обов’язкове і має бути детальним (мінімум 10 символів).';
            }
            // Записуємо гіпотезу в стан — для аналізу під час зациклення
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
        });
    }
    // Допоміжний метод для збереження успішного рішення в історії
    async addToErrorHistory(entry) {
        try {
            const historyPath = './workspace/.error-history.json';
            let history = [];
            if (this.fileOps.fileExists(historyPath)) {
                const content = this.fileOps.readFileSafe(historyPath);
                history = JSON.parse(content) || [];
            }
            history.push({
                ...entry,
                timestamp: new Date().toISOString()
            });
            this.fileOps.writeFileSafe(historyPath, JSON.stringify(history, null, 2));
        }
        catch (err) {
            console.warn('⚠️ Не вдалося зберегти рішення в історії помилок:', err);
        }
    }
    // Завантажує історію помилок з файлу
    async loadErrorHistory() {
        const historyPath = './workspace/.error-history.json';
        if (!this.fileOps.fileExists(historyPath)) {
            return [];
        }
        try {
            const content = this.fileOps.readFileSafe(historyPath);
            return JSON.parse(content) || [];
        }
        catch (e) {
            console.warn('⚠️ Не вдалося завантажити історію помилок:', e);
            return [];
        }
    }
}
exports.CehCoder = CehCoder;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
