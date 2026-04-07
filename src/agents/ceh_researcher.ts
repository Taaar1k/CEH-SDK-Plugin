import { FileOps } from '../core/FileOps';

export class CehResearcher {
  name = 'ceh_researcher';
  description = 'Читає файл і повертає його вміст або скелет (сигнатури). Використовуй для аналізу існуючого коду перед редагуванням.';

  constructor(private fileOps: FileOps) {}

  async call({
    file_path,
    mode,
    query
  }: {
    file_path: string;
    mode: 'full' | 'outline';
    query?: string;
  }): Promise<string> {
    if (!file_path || !file_path.trim()) {
      return 'ПОМИЛКА: Поле "file_path" обов’язкове.';
    }

    try {
      const content = this.fileOps.readFileSafe(file_path);

      if (mode === 'outline') {
        return this.fileOps.extractOutline(content);
      } else {
        // mode === 'full'
        return content;
      }
    } catch (error) {
      return `ПОМИЛКА: Не вдалося прочитати файл ${file_path}: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
}

// Не реєструємо через registerTool — використовується автоматична реєстрація через імпорт у index.ts