"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehQA = void 0;
const telemetry_1 = require("../core/telemetry");
class CehQA {
    stateManager;
    commandRunner;
    name = 'ceh_qa';
    description = 'Запускає тести, класифікує помилки, зупиняє при зацикленні.';
    constructor(stateManager, commandRunner) {
        this.stateManager = stateManager;
        this.commandRunner = commandRunner;
    }
    async call({ command_to_run }) {
        return (0, telemetry_1.traceAgentCall)('qa', async () => {
            const state = this.stateManager.getState();
            const result = await this.commandRunner.runCommand(command_to_run);
            const hasError = result.stderr.length > 0 ||
                result.stdout.includes('error') ||
                result.stdout.includes('ERROR') ||
                result.stdout.includes('FAIL');
            if (!hasError) {
                state.iteration_count = 0; // Скидаємо лічильник при успіху
                this.stateManager.updateState(state);
                const dod = state.definition_of_done;
                if (dod.length === 0) {
                    return `✅ "${command_to_run}" пройшла. Definition of Done не визначено.`;
                }
                return `✅ "${command_to_run}" пройшла. Перевір Definition of Done:\n${dod.map(d => `- [ ] ${d}`).join('\n')}`;
            }
            // --- ПОМИЛКА ---
            state.iteration_count = (state.iteration_count || 0) + 1;
            const errorContext = (result.stderr + '\n' + result.stdout).trim();
            state.current_error_context = errorContext;
            this.stateManager.updateState(state);
            // Anti-Loop: 5 спроб = стоп
            if (state.iteration_count >= 5) {
                return `🛑 FATAL: ${state.iteration_count} невдалих спроб. ЗУПИНИСЬ.\nВиклич ceh_ask_human з reason="fatal_error".\nОстання помилка:\n${this.truncate(errorContext, 500)}`;
            }
            // Класифікація
            const errorType = this.classifyError(errorContext);
            const suggestions = this.suggestFixes(errorContext, errorType);
            const report = {
                error_type: errorType,
                error_context: this.truncate(errorContext, 1000),
                suggested_hypotheses: suggestions,
            };
            const prefix = state.iteration_count >= 3
                ? `⚠️ Спроба ${state.iteration_count}/5. ЗМІНИ ПІДХІД — попередні фікси не працюють.\n\n`
                : `❌ Спроба ${state.iteration_count}/5.\n\n`;
            return prefix + JSON.stringify(report, null, 2);
        });
    }
    classifyError(error) {
        // TypeScript
        if (error.includes('is not assignable to'))
            return 'TypeScript Type Error';
        if (error.includes('Cannot find module') || error.includes('Cannot find name'))
            return 'Import/Reference Error';
        if (error.includes('Unexpected token') || error.includes('SyntaxError'))
            return 'Syntax Error';
        if (error.includes('Property') && error.includes('does not exist'))
            return 'Property Access Error';
        // Runtime
        if (error.includes('ReferenceError'))
            return 'Runtime Reference Error';
        if (error.includes('TypeError'))
            return 'Runtime Type Error';
        if (error.includes('RangeError'))
            return 'Range Error';
        // System
        if (error.includes('TIMEOUT'))
            return 'Timeout Error';
        if (error.includes('ENOENT'))
            return 'File Not Found Error';
        if (error.includes('EACCES') || error.includes('Permission denied'))
            return 'Permission Error';
        if (error.includes('ENOMEM') || error.includes('heap out of memory'))
            return 'Out of Memory Error';
        // Test frameworks
        if (error.includes('AssertionError') || error.includes('expect('))
            return 'Test Assertion Error';
        if (error.includes('FAIL'))
            return 'Test Failure';
        return 'Unknown Error';
    }
    suggestFixes(error, errorType) {
        const suggestions = [];
        if (errorType === 'TypeScript Type Error') {
            suggestions.push('Перевір типи — можливо потрібен import інтерфейсу');
            suggestions.push('Перевір чи API повертає очікуваний тип (string vs number)');
        }
        else if (errorType === 'Import/Reference Error') {
            suggestions.push('Перевір шлях імпорту та розширення файлу');
            suggestions.push('Перевір чи файл експортується з index.ts');
        }
        else if (errorType === 'Syntax Error') {
            suggestions.push('Перевір відсутні дужки, коми, крапки з комою');
        }
        else if (errorType === 'Timeout Error') {
            suggestions.push('Команда зависла — перевір чи не чекає на stdin або мережу');
        }
        else if (errorType === 'File Not Found Error') {
            suggestions.push('Файл не існує — перевір шлях, можливо треба create_file');
        }
        else if (errorType === 'Permission Error') {
            suggestions.push('Нема прав на файл/директорію — виклич ceh_ask_human');
        }
        else if (errorType === 'Out of Memory Error') {
            suggestions.push('Не вистачає пам\'яті — зменш обсяг даних або оптимізуй код');
        }
        else {
            suggestions.push('Прочитай error_context уважно і знайди рядок з помилкою');
            suggestions.push('Використай ceh_researcher щоб прочитати файл з помилкою');
        }
        return suggestions;
    }
    truncate(text, maxLength) {
        if (text.length <= maxLength)
            return text;
        return text.substring(0, maxLength) + '\n... (обрізано)';
    }
}
exports.CehQA = CehQA;
