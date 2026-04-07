"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehOrchestrator = void 0;
const GitManager_1 = require("../core/GitManager");
class CehOrchestrator {
    stateManager;
    configReader;
    name = 'ceh_orchestrator';
    description = 'Приймає запит користувача. Ініціалізує нову задачу, робить git commit і передає керування архітектору.';
    constructor(stateManager, configReader) {
        this.stateManager = stateManager;
        this.configReader = configReader;
    }
    async call({ user_request }) {
        // Ініціалізуємо Git, якщо ще не ініціалізований
        const gitManager = new GitManager_1.GitManager(this.configReader.getWorkspaceRoot());
        await gitManager.initIfNeeded();
        // Робимо commit перед новою задачею (збереження поточного стану)
        await gitManager.commitCurrentState(`Auto-save before task: ${user_request.substring(0, 50)}...`);
        // Скидаємо стан на початковий
        this.stateManager.resetState();
        return '[SYSTEM: Ти Оркестратор. Твоя мета - розбити запит юзера на зрозумілу задачу (Task).]\n\nЗадача створена. Виклич ceh_architect для складання плану.';
    }
}
exports.CehOrchestrator = CehOrchestrator;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
