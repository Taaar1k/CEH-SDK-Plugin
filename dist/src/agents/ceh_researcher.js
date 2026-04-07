"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CehResearcher = void 0;
class CehResearcher {
    fileOps;
    name = 'ceh_researcher';
    description = 'Читає файл і повертає його вміст або скелет (сигнатури). Використовуй для аналізу існуючого коду перед редагуванням.';
    constructor(fileOps) {
        this.fileOps = fileOps;
    }
    async call({ file_path, mode, query }) {
        if (!file_path || !file_path.trim()) {
            return 'ПОМИЛКА: Поле "file_path" обов’язкове.';
        }
        try {
            const content = this.fileOps.readFileSafe(file_path);
            if (mode === 'outline') {
                return this.fileOps.extractOutline(content);
            }
            else {
                // mode === 'full'
                return content;
            }
        }
        catch (error) {
            return `ПОМИЛКА: Не вдалося прочитати файл ${file_path}: ${error instanceof Error ? error.message : String(error)}`;
        }
    }
}
exports.CehResearcher = CehResearcher;
// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts
