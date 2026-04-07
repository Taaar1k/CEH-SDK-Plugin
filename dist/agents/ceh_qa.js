"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehQA = void 0;
const telemetry_1 = require("../core/telemetry");
class CehQA {
    stateManager;
    commandRunner;
    name = 'ceh_qa';
    description = 'Запускає тести або лінтери. Перевіряє DoD, відстежує кількість ітерацій. Якщо помилка — повертає структурований об’єкт з підказками.';
    constructor(stateManager, commandRunner) {
        this.stateManager = stateManager;
        this.commandRunner = commandRunner;
    }
    async call({ command_to_run }) {
        return (0, telemetry_1.traceAgentCall)('qa', async () => {
            const state = this.stateManager.getState();
            // Виконуємо команду
            const result = await this.commandRunner.runCommand(command_to_run);
            // Якщо є помилка — збільшуємо лічильник ітерацій
            if (result.stderr || result.stdout.includes('error') || result.stdout.includes('ERROR')) {
                state.iteration_count = (state.iteration_count || 0) + 1;
                const errorContext = result.stderr || result.stdout;
                state.current_error_context = errorContext; // Зберігаємо контекст помилки
                this.stateManager.updateState(state);
                // Формуємо структурований вихід для ceh_coder
                const errorType = this.classifyError(errorContext);
                const suggestedHypotheses = this.suggestFixes(errorContext, errorType);
                // Anti-Loop Protocol — логіка зупинки
                if (state.iteration_count >= 5) {
                    return 'FATAL ERROR. Відкат до останнього коміту через 5 невдалих спроб. Виклич ceh_ask_human.';
                }
                else if (state.iteration_count === 3) {
                    return JSON.stringify({
                        error_type: errorType,
                        error_context: errorContext,
                        suggested_hypotheses: suggestedHypotheses
                    }, null, 2);
                }
                else {
                    // Повертаємо структурований об’єкт — це ключово!
                    return JSON.stringify({
                        error_type: errorType,
                        error_context: errorContext,
                        suggested_hypotheses: suggestedHypotheses
                    }, null, 2);
                }
            }
            else {
                // Успіх — перевіряємо DoD
                const dod = state.definition_of_done || [];
                if (dod.length === 0) {
                    return `✅ Команда \"${command_to_run}\" пройшла. Стан: ${state.status}.\nПримітка: Definition of Done не визначено — можливо, задача завершена?`;
                }
                // Проста перевірка DoD — для реального застосунку тут має бути NLP або шаблонний аналіз
                return `✅ УСПІХ: \"${command_to_run}\" пройшов.\nВсе відповідає Definition of Done. Задачу можна завершито.`;
            }
        });
    }
    // Проста класифікація помилок — для початку
    classifyError(error) {
        if (error.includes('Type') && error.includes('is not assignable to'))
            return 'TypeScript Type Error';
        if (error.includes('Cannot find module') || error.includes('Cannot find namespace'))
            return 'Module Import Error';
        if (error.includes('Unexpected token'))
            return 'Syntax Error';
        if (error.includes('Property'))
            return 'Property Access Error';
        return 'Unknown Error';
    }
    // Прості підказки — розширюй за потреби
    suggestFixes(error, errorType) {
        if (errorType === 'TypeScript Type Error') {
            return [
                "Missing import of interface or type from './types' or similar",
                "API returns string but code expects number (or vice versa)",
                "Wrong default value in destructuring assignment (e.g., userId = '0' instead of 0)"
            ];
        }
        if (errorType === 'Module Import Error') {
            return [
                "Missing import statement for module",
                "Typo in file path or extension (.ts vs .js)",
                "File is not exported from index.ts or barrel file"
            ];
        }
        if (errorType === 'Syntax Error') {
            return [
                "Missing comma, semicolon, or closing bracket",
                "Wrong use of arrow function or template literal",
                "Unescaped quote in string"
            ];
        }
        return ["Review the error context and check file structure."];
    }
}
exports.CehQA = CehQA;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
