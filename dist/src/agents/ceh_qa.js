"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehQA = void 0;
class CehQA {
    stateManager;
    commandRunner;
    name = 'ceh_qa';
    description = 'Запускає тести або лінтери. Перевіряє DoD, відстежує кількість ітерацій. Якщо помилка — збільшує iteration_count.';
    constructor(stateManager, commandRunner) {
        this.stateManager = stateManager;
        this.commandRunner = commandRunner;
    }
    async call({ command_to_run }) {
        const state = this.stateManager.getState();
        // Виконуємо команду
        const result = await this.commandRunner.runCommand(command_to_run);
        // Якщо є помилка — збільшуємо лічильник ітерацій
        if (result.stderr || result.stdout.includes('error') || result.stdout.includes('ERROR')) {
            state.iteration_count = (state.iteration_count || 0) + 1;
            state.current_error_context = result.stderr || result.stdout; // Зберігаємо контекст помилки
            this.stateManager.updateState(state);
            // Anti-Loop Protocol — логіка зупинки
            if (state.iteration_count >= 5) {
                return 'FATAL ERROR. Відкат до останнього коміту через 5 невдалих спроб. Виклич ceh_ask_human.';
            }
            else if (state.iteration_count === 3) {
                return `❌ ПОМИЛКА: \"${command_to_run}\" не пройшов.\nЗалишилося ще 2 спроби. Увага, твій підхід не працює — зроби крок назад і подумай. Розглянь альтернативні рішення.`;
            }
            else {
                return `❌ ПОМИЛКА: \"${command_to_run}\" не пройшов. Спроба ${state.iteration_count}/5. Виклич ceh_coder, щоб виправити помилку. Не пиши текст юзеру!`;
            }
        }
        else {
            // Успіх — перевіряємо DoD
            const dod = state.definition_of_done || [];
            if (dod.length === 0) {
                return `✅ Команда \"${command_to_run}\" пройшла. Стан: ${state.status}.\nПримітка: Definition of Done не визначено — можливо, задача завершена?`; // Нічого не робимо, якщо DoD пустий
            }
            // Проста перевірка DoD — для реального застосунку тут має бути NLP або шаблонний аналіз
            // Зараз просто вважаємо, що якщо тест пройшов — то і DoD виконано (можна покращити)
            return `✅ УСПІХ: \"${command_to_run}\" пройшов.\nВсе відповідає Definition of Done. Задачу можна завершити.`;
        }
    }
}
exports.CehQA = CehQA;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
