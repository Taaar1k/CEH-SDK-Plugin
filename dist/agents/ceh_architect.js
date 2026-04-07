"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehArchitect = void 0;
class CehArchitect {
    stateManager;
    name = 'ceh_architect';
    description = 'Аналізує запит користувача і генерує детальний план файлів та критеріїв успіху (Definition of Done).';
    constructor(stateManager) {
        this.stateManager = stateManager;
    }
    async call({ user_request }) {
        // Шаблони для розбору запитів
        const plan = this.generateFilePlan(user_request);
        const definitionOfDone = this.generateDefinitionOfDone(user_request);
        // Оновлюємо стан з новим планом
        const state = this.stateManager.getState();
        state.file_plan = plan.map(path => ({ path, status: 'pending' }));
        state.definition_of_done = definitionOfDone;
        state.current_phase = 'CODING';
        this.stateManager.updateState(state);
        return `
[SYSTEM: Ти Архітектор. Твоя задача — розбити запит на конкретні файли та критерії перевірки.]

✅ План сформовано:

${plan.map(p => `- \`${p}\``).join('\n')}

🎯 Критерії успіху (Definition of Done):
${definitionOfDone.map(d => `- ${d}`).join('\n')}

➡️ Тепер виклич ceh_coder для першого файлу зі списку, або ceh_researcher, якщо треба дізнатися про існуючий код.
    `.trim();
    }
    generateFilePlan(user_request) {
        const requestLower = user_request.toLowerCase();
        // Патерни для розпізнавання запитів
        if (requestLower.includes('кнопка') && requestLower.includes('зворотній зв’язок')) {
            return [
                'src/components/FeedbackButton.tsx',
                'src/styles/feedback-button.css',
                'src/lib/feedbackService.ts',
                'tests/unit/FeedbackButton.test.tsx'
            ];
        }
        if (requestLower.includes('авторизація') || requestLower.includes('логін')) {
            return [
                'src/auth/LoginForm.tsx',
                'src/auth/useAuth.ts',
                'src/api/authApi.ts',
                'src/lib/jwtUtils.ts',
                'tests/e2e/login.spec.js'
            ];
        }
        if (requestLower.includes('таблиця') && requestLower.includes('користувачів')) {
            return [
                'src/components/UserTable.tsx',
                'src/api/userApi.ts',
                'src/types/User.ts',
                'src/store/usersStore.ts',
                'tests/unit/UserTable.test.tsx'
            ];
        }
        // Загальний шаблон для інших запитів
        const baseName = user_request.replace(/[^a-zA-Z0-9]/g, '-').slice(0, 30);
        return [
            `src/components/${baseName}.tsx`,
            `src/lib/${baseName}Service.ts`,
            `tests/unit/${baseName}.test.tsx`
        ];
    }
    generateDefinitionOfDone(user_request) {
        const requestLower = user_request.toLowerCase();
        if (requestLower.includes('кнопка') && requestLower.includes('зворотній зв’язок')) {
            return [
                'Кнопка відображається у нижньому правому куті екрану',
                'При кліку відкривається форма з полями: ім\'я, email, повідомлення',
                'Форма відправляє дані на /api/feedback (POST)',
                'Після успішної відправки — спливає повідомлення «Дякуємо!»',
                'Тест покриває клік, відправлення та обробку помилок'
            ];
        }
        if (requestLower.includes('авторизація') || requestLower.includes('логін')) {
            return [
                'Форма має поля: email, пароль, кнопка "Увійти"',
                'При неправильних даних — виводиться помилка',
                'При успішному вході — зберігається JWT у localStorage',
                'Після входу — користувач перенаправляється на /dashboard',
                'Тест покриває валідацію, запити до API та збереження сесії'
            ];
        }
        if (requestLower.includes('таблиця') && requestLower.includes('користувачів')) {
            return [
                'Таблиця завантажує список користувачів з /api/users',
                'Показує: ім\'я, email, роль, дата реєстрації',
                'Є пагінація (20 елементів на сторінку)',
                'Ще є пошук за іменем/поштою',
                'Тест покриває завантаження, пошук та пагінацію'
            ];
        }
        // Загальний шаблон
        return [
            `Код відповідає стилю проекту (ESLint + Prettier)`,
            `Створено базовий тест для основного компонента`,
            `Документація додана у README.md, якщо потрібно`,
            `Зміни закомічені в окремій гілці ${user_request.slice(0, 15).replace(/[^a-z0-9]/gi, '-')}-feature`
        ];
    }
}
exports.CehArchitect = CehArchitect;
