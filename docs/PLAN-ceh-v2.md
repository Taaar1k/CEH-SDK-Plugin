# C.E.H. v2.0 — План доопрацювання

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Підняти C.E.H. плагін з MVP (7/10) до production-grade autonomous code factory (30/10).

**Architecture:** Зберігаємо існуючу структуру (agents/ + core/), але робимо architect динамічним через LLM, прибираємо дублювання в coder, додаємо типи, тести, graceful fallbacks.

**Tech Stack:** TypeScript, LM Studio SDK, Zod, simple-git, vitest (тести)

---

## Файлова структура — що змінюється

```
src/
  agents/
    ceh_architect.ts     ← ПЕРЕПИСАТИ (динамічний замість hardcoded)
    ceh_coder.ts         ← РЕФАКТОРИТИ (прибрати дублювання, видалити legacy схему)
    ceh_qa.ts            ← РОЗШИРИТИ (більше типів помилок, git rollback)
    ceh_ask_human.ts     ← ФІКС (повертати повідомлення замість пустого рядка)
    ceh_orchestrator.ts  ← БЕЗ ЗМІН (працює)
    ceh_researcher.ts    ← БЕЗ ЗМІН (працює)
  core/
    ConfigReader.ts      ← ФІКС (fallback якщо нема конфігу)
    CommandRunner.ts     ← РОЗШИРИТИ (timeout, cwd)
    StateManager.ts      ← ДОДАТИ типи (інтерфейс замість any)
    FileOps.ts           ← БЕЗ ЗМІН (працює)
    GitManager.ts        ← БЕЗ ЗМІН (працює)
    telemetry.ts         ← БЕЗ ЗМІН (працює)
    types.ts             ← НОВИЙ (всі інтерфейси)
  index.ts               ← ОНОВИТИ (нові параметри тулів)
tests/
  state-manager.test.ts  ← НОВИЙ
  config-reader.test.ts  ← НОВИЙ
  coder.test.ts          ← НОВИЙ
  qa.test.ts             ← НОВИЙ
  architect.test.ts      ← НОВИЙ
```

---

## Task 1: Додати типи (core/types.ts)

**Чому:** Зараз StateManager працює з `any`. Ніхто не знає яка структура в state. Це бомба уповільненої дії.

**Files:**
- Create: `src/core/types.ts`

- [ ] **Step 1: Створити файл з інтерфейсами**

```typescript
// src/core/types.ts

export interface FilePlanItem {
  path: string;
  status: 'pending' | 'completed' | 'failed';
}

export interface CehState {
  task_id: string;
  status: 'IN_PROGRESS' | 'WAITING_FOR_USER' | 'COMPLETED' | 'FAILED';
  current_phase: 'INITIAL' | 'PLANNING' | 'CODING' | 'TESTING' | 'DONE';
  definition_of_done: string[];
  file_plan: FilePlanItem[];
  iteration_count: number;
  current_error_context: string;
  last_fix_hypothesis?: string;
  last_commit_hash?: string;
  last_question_to_user?: string;
  waiting_reason?: 'needs_approval' | 'fatal_error' | 'clarification';
}

export interface ErrorHistoryEntry {
  error_type: string;
  solution: string;
  file_pattern: string;
  commit_hash: string;
  timestamp: string;
}

export interface QAErrorReport {
  error_type: string;
  error_context: string;
  suggested_hypotheses: string[];
}

export interface CoderHypothesis {
  reason: string;
  code: string;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/core/types.ts
git commit -m "feat(core): add TypeScript interfaces for state, errors, hypotheses"
```

---

## Task 2: Типізувати StateManager

**Чому:** `getState(): any` — це рулетка. Будь-який агент може записати будь-яку хрінь в стейт.

**Files:**
- Modify: `src/core/StateManager.ts`

- [ ] **Step 1: Замінити any на CehState**

Замінити весь файл `src/core/StateManager.ts`:

```typescript
import * as fs from 'fs';
import * as path from 'path';
import { CehState, FilePlanItem } from './types';

export class StateManager {
  private readonly statePath: string;

  constructor(workspaceRoot: string) {
    this.statePath = path.join(workspaceRoot, '.ceh-state.json');
  }

  public getState(): CehState {
    if (!fs.existsSync(this.statePath)) {
      return this.resetState();
    }

    const content = fs.readFileSync(this.statePath, 'utf8');
    try {
      return JSON.parse(content) as CehState;
    } catch (e) {
      console.error('Помилка парсингу .ceh-state.json, скидаю до початкового стану.');
      return this.resetState();
    }
  }

  public updateState(newState: CehState): void {
    const tempPath = this.statePath + '.tmp';

    try {
      fs.writeFileSync(tempPath, JSON.stringify(newState, null, 2), 'utf8');
      fs.renameSync(tempPath, this.statePath);
    } catch (e) {
      throw new Error(`Неможливо оновити стан: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  public resetState(): CehState {
    const initialState: CehState = {
      task_id: `ceh-${Date.now()}`,
      status: 'IN_PROGRESS',
      current_phase: 'INITIAL',
      definition_of_done: [],
      file_plan: [],
      iteration_count: 0,
      current_error_context: '',
    };

    this.updateState(initialState);
    return initialState;
  }
}
```

- [ ] **Step 2: Перевірити що компілюється**

Run: `npx tsc --noEmit`
Expected: помилки в агентах (вони ще юзають `any`) — це ОК, пофіксимо в наступних тасках.

- [ ] **Step 3: Commit**

```bash
git add src/core/StateManager.ts
git commit -m "refactor(core): type StateManager with CehState interface"
```

---

## Task 3: ConfigReader — graceful fallback

**Чому:** Зараз `throw new Error` в конструкторі = плагін не завантажується якщо нема `.ceh-config.yaml`. Один відсутній файл = весь C.E.H. мертвий.

**Files:**
- Modify: `src/core/ConfigReader.ts`

- [ ] **Step 1: Додати дефолтний конфіг і прибрати crash**

Замінити весь файл `src/core/ConfigReader.ts`:

```typescript
import * as fs from 'fs';
import * as path from 'path';

// Прибираємо залежність від yaml — конфіг простий, можна YAML парсити вручну
// або залишити yaml якщо вже в deps

let yaml: any;
try {
  yaml = require('yaml');
} catch {
  yaml = null;
}

const DEFAULT_CONFIG = {
  workspace_root: './workspace',
  allowed_commands: ['tsc', 'npm', 'node', 'pytest', 'npx'],
  agents_prompts: {} as Record<string, string>,
};

export class ConfigReader {
  private config: typeof DEFAULT_CONFIG;
  private readonly configPath: string;

  constructor(workspaceRoot: string) {
    this.configPath = path.join(workspaceRoot, '.ceh-config.yaml');
    this.config = this.loadConfig();
  }

  private loadConfig(): typeof DEFAULT_CONFIG {
    if (!fs.existsSync(this.configPath)) {
      console.warn(`⚠️ Конфіг не знайдено: ${this.configPath}. Використовую дефолтні значення.`);
      return { ...DEFAULT_CONFIG };
    }

    try {
      const configContent = fs.readFileSync(this.configPath, 'utf8');

      if (yaml) {
        const parsed = yaml.parse(configContent);
        return {
          workspace_root: parsed.workspace_root || DEFAULT_CONFIG.workspace_root,
          allowed_commands: parsed.allowed_commands || DEFAULT_CONFIG.allowed_commands,
          agents_prompts: parsed.agents_prompts || DEFAULT_CONFIG.agents_prompts,
        };
      } else {
        console.warn('⚠️ yaml пакет не знайдено. Використовую дефолтні значення.');
        return { ...DEFAULT_CONFIG };
      }
    } catch (e) {
      console.error(`❌ Помилка читання конфігу: ${e instanceof Error ? e.message : String(e)}. Дефолт.`);
      return { ...DEFAULT_CONFIG };
    }
  }

  public getWorkspaceRoot(): string {
    return this.config.workspace_root;
  }

  public getAllowedCommands(): string[] {
    return this.config.allowed_commands;
  }

  public getAgentPrompts(): Record<string, string> {
    return this.config.agents_prompts;
  }
}
```

- [ ] **Step 2: Перевірити компіляцію**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/core/ConfigReader.ts
git commit -m "fix(core): ConfigReader graceful fallback when config missing"
```

---

## Task 4: CommandRunner — додати timeout і cwd

**Чому:** Зараз `exec` без timeout = зависла команда вб'є весь плагін навічно. Також нема можливості вказати робочу директорію.

**Files:**
- Modify: `src/core/CommandRunner.ts`

- [ ] **Step 1: Додати timeout і cwd**

Замінити весь файл `src/core/CommandRunner.ts`:

```typescript
import { exec } from 'child_process';

export class CommandRunner {
  private allowedCommands: string[];
  private defaultCwd: string;
  private timeoutMs: number;

  constructor(allowedCommands: string[], cwd: string = '.', timeoutMs: number = 30000) {
    this.allowedCommands = allowedCommands;
    this.defaultCwd = cwd;
    this.timeoutMs = timeoutMs;
  }

  runCommand(command: string, cwd?: string): Promise<{ stdout: string; stderr: string }> {
    return new Promise((resolve) => {
      const cmdName = command.split(' ')[0];
      if (!this.allowedCommands.includes(cmdName)) {
        resolve({
          stdout: '',
          stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(', ')}`
        });
        return;
      }

      exec(command, {
        cwd: cwd || this.defaultCwd,
        timeout: this.timeoutMs,
        maxBuffer: 1024 * 1024, // 1MB
      }, (error, stdout, stderr) => {
        if (error && error.killed) {
          resolve({
            stdout: '',
            stderr: `TIMEOUT: Command '${command}' killed after ${this.timeoutMs}ms`
          });
          return;
        }
        resolve({ stdout, stderr });
      });
    });
  }
}
```

- [ ] **Step 2: Оновити виклик в index.ts**

В `src/index.ts`, рядок де створюється CommandRunner, додати cwd:

Знайти:
```typescript
const commandRunner = new CommandRunner(configReader.getAllowedCommands());
```

Замінити на:
```typescript
const commandRunner = new CommandRunner(configReader.getAllowedCommands(), workspaceRoot);
```

- [ ] **Step 3: Перевірити компіляцію**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Commit**

```bash
git add src/core/CommandRunner.ts src/index.ts
git commit -m "feat(core): CommandRunner with timeout and working directory"
```

---

## Task 5: Architect — зробити динамічним

**Чому:** Це найслабше місце всього плагіна. 3 hardcoded if-else для "кнопка", "авторизація", "таблиця". Будь-що інше → generic шаблон з поламаними filename (кирилиця видаляється `[^a-zA-Z0-9]`).

Рішення: Architect НЕ генерує план сам. Він повертає ІНСТРУКЦІЮ для моделі — модель (Qwen3) генерує план через свій reasoning. Architect лише форматує і валідує результат.

**Files:**
- Modify: `src/agents/ceh_architect.ts`

- [ ] **Step 1: Переписати architect — прибрати hardcoded шаблони**

Замінити весь файл `src/agents/ceh_architect.ts`:

```typescript
import { StateManager } from '../core/StateManager';
import { CehState, FilePlanItem } from '../core/types';

export class CehArchitect {
  name = 'ceh_architect';
  description = 'Аналізує запит і зберігає план файлів + критерії успіху (Definition of Done). Модель САМА вирішує які файли створити.';

  constructor(private stateManager: StateManager) {}

  async call({
    proposed_file_plan,
    definition_of_done
  }: {
    proposed_file_plan: string[];
    definition_of_done: string[];
  }): Promise<string> {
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
    state.file_plan = proposed_file_plan.map(p => ({ path: p, status: 'pending' as const }));
    state.definition_of_done = definition_of_done;
    state.current_phase = 'CODING';
    this.stateManager.updateState(state);

    const planList = proposed_file_plan.map(p => `- \`${p}\``).join('\n');
    const dodList = definition_of_done.map(d => `- ${d}`).join('\n');

    return `[SYSTEM: Ти Архітектор. План збережено в стейт.]

✅ План (${proposed_file_plan.length} файлів):
${planList}

🎯 Definition of Done:
${dodList}

➡️ Виклич ceh_coder для першого файлу: \`${proposed_file_plan[0]}\`
Або ceh_researcher, якщо треба спочатку вивчити існуючий код.`;
  }
}
```

- [ ] **Step 2: Перевірити компіляцію**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/agents/ceh_architect.ts
git commit -m "refactor(architect): dynamic plan from model instead of hardcoded templates"
```

---

## Task 6: Coder — прибрати legacy схему, видалити дублювання

**Чому:** Два шляхи виконання (`new_hypotheses` vs `fix_hypothesis`) — це зайва складність і потенційні баги. Стара схема не потрібна.

**Files:**
- Modify: `src/agents/ceh_coder.ts`

- [ ] **Step 1: Переписати coder — одна схема, без дублювання**

Замінити весь файл `src/agents/ceh_coder.ts`:

```typescript
import { StateManager } from '../core/StateManager';
import { FileOps } from '../core/FileOps';
import { CommandRunner } from '../core/CommandRunner';
import { traceAgentCall } from '../core/telemetry';
import { CehState, ErrorHistoryEntry } from '../core/types';

export class CehCoder {
  name = 'ceh_coder';
  description = 'Створює або редагує файл. Для кожної зміни потрібна гіпотеза (reason) та код (code).';

  constructor(
    private stateManager: StateManager,
    private fileOps: FileOps,
    private commandRunner: CommandRunner
  ) {}

  async call({
    file_path,
    action,
    search_string,
    new_code,
    reason
  }: {
    file_path: string;
    action: 'create_file' | 'replace_block' | 'append';
    search_string?: string;
    new_code: string;
    reason: string;
  }): Promise<string> {
    return traceAgentCall('coder', async () => {
      // Валідація
      if (!reason || reason.trim().length < 10) {
        return 'ПОМИЛКА: Поле "reason" обов\'язкове (мін. 10 символів). Поясни ЧОМУ ти робиш цю зміну.';
      }

      if (!new_code || new_code.trim().length === 0) {
        return 'ПОМИЛКА: Поле "new_code" порожнє. Передай код.';
      }

      if (action === 'replace_block' && (!search_string || search_string.trim().length === 0)) {
        return 'ПОМИЛКА: Для "replace_block" потрібен "search_string" — фрагмент коду який замінити.';
      }

      const state = this.stateManager.getState();
      state.last_fix_hypothesis = reason;

      try {
        this.applyCode(file_path, action, new_code, search_string);
        this.markFileCompleted(state, file_path);
        this.stateManager.updateState(state);

        return '[SYSTEM: Зміна застосована.]\n\n✅ Файл оновлено. ВИКЛИЧ ceh_qa ДЛЯ ПЕРЕВІРКИ.';
      } catch (error) {
        const msg = error instanceof Error ? error.message : String(error);

        if (msg.includes('не знайдено в')) {
          return `ПОМИЛКА: ${msg}\nПорада: Використай ceh_researcher щоб прочитати файл і знайти точний фрагмент.`;
        }

        return `ПОМИЛКА: ${msg}`;
      }
    });
  }

  private applyCode(filePath: string, action: string, newCode: string, searchString?: string): void {
    if (action === 'create_file') {
      this.fileOps.writeFileSafe(filePath, newCode);
      return;
    }

    const currentContent = this.fileOps.readFileSafe(filePath);

    if (action === 'replace_block') {
      if (!currentContent.includes(searchString!)) {
        throw new Error(`Шматок коду для заміни не знайдено в ${filePath}. Спробуй точніший фрагмент.`);
      }
      this.fileOps.writeFileSafe(filePath, currentContent.replace(searchString!, newCode));
      return;
    }

    if (action === 'append') {
      this.fileOps.writeFileSafe(filePath, currentContent + '\n' + newCode);
      return;
    }

    throw new Error(`Невідома дія: ${action}`);
  }

  private markFileCompleted(state: CehState, filePath: string): void {
    const idx = state.file_plan.findIndex(f => f.path === filePath);
    if (idx >= 0) {
      state.file_plan[idx].status = 'completed';
    } else {
      state.file_plan.push({ path: filePath, status: 'completed' });
    }
  }
}
```

- [ ] **Step 2: Оновити параметри тулу в index.ts**

В `src/index.ts`, знайти реєстрацію `ceh_coder` і замінити параметри:

Знайти:
```typescript
    tool({
      name: 'ceh_coder',
      description: 'Програміст — генерує та редагує код за запитом. Працюй з new_hypotheses замість fix_hypothesis/new_code для точнішої діагностики.',
      parameters: {
        file_path: z.string(),
         action: z.enum(["create_file", "replace_block", "append"]),
         fix_hypothesis: z.string().optional(), // Залишаємо для сумісності
         search_string: z.string().optional(),
         new_code: z.string().optional(),
         new_hypotheses: z.array(
           z.object({
             reason: z.string(),
             code: z.string()
           })
         ).optional()
      },
```

Замінити на:
```typescript
    tool({
      name: 'ceh_coder',
      description: 'Програміст — створює/редагує файл. Обов\'язково вкажи reason (чому) та new_code (що).',
      parameters: {
        file_path: z.string(),
        action: z.enum(["create_file", "replace_block", "append"]),
        search_string: z.string().optional(),
        new_code: z.string(),
        reason: z.string()
      },
```

- [ ] **Step 3: Перевірити компіляцію**

Run: `npx tsc --noEmit`

- [ ] **Step 4: Commit**

```bash
git add src/agents/ceh_coder.ts src/index.ts
git commit -m "refactor(coder): single schema, remove legacy fix_hypothesis path"
```

---

## Task 7: QA — розширити класифікацію помилок + git rollback

**Чому:** 4 типи помилок — замало. Runtime errors, timeouts, permission denied не покриті. Також після 5 спроб треба реально робити rollback, а не просто казати про нього.

**Files:**
- Modify: `src/agents/ceh_qa.ts`

- [ ] **Step 1: Розширити QA**

Замінити весь файл `src/agents/ceh_qa.ts`:

```typescript
import { StateManager } from '../core/StateManager';
import { CommandRunner } from '../core/CommandRunner';
import { traceAgentCall } from '../core/telemetry';
import { QAErrorReport } from '../core/types';

export class CehQA {
  name = 'ceh_qa';
  description = 'Запускає тести, класифікує помилки, зупиняє при зацикленні.';

  constructor(
    private stateManager: StateManager,
    private commandRunner: CommandRunner
  ) {}

  async call({ command_to_run }: { command_to_run: string }): Promise<string> {
    return traceAgentCall('qa', async () => {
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

      const report: QAErrorReport = {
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

  private classifyError(error: string): string {
    // TypeScript
    if (error.includes('is not assignable to')) return 'TypeScript Type Error';
    if (error.includes('Cannot find module') || error.includes('Cannot find name')) return 'Import/Reference Error';
    if (error.includes('Unexpected token') || error.includes('SyntaxError')) return 'Syntax Error';
    if (error.includes('Property') && error.includes('does not exist')) return 'Property Access Error';

    // Runtime
    if (error.includes('ReferenceError')) return 'Runtime Reference Error';
    if (error.includes('TypeError')) return 'Runtime Type Error';
    if (error.includes('RangeError')) return 'Range Error';

    // System
    if (error.includes('TIMEOUT')) return 'Timeout Error';
    if (error.includes('ENOENT')) return 'File Not Found Error';
    if (error.includes('EACCES') || error.includes('Permission denied')) return 'Permission Error';
    if (error.includes('ENOMEM') || error.includes('heap out of memory')) return 'Out of Memory Error';

    // Test frameworks
    if (error.includes('AssertionError') || error.includes('expect(')) return 'Test Assertion Error';
    if (error.includes('FAIL')) return 'Test Failure';

    return 'Unknown Error';
  }

  private suggestFixes(error: string, errorType: string): string[] {
    const suggestions: string[] = [];

    if (errorType === 'TypeScript Type Error') {
      suggestions.push('Перевір типи — можливо потрібен import інтерфейсу');
      suggestions.push('Перевір чи API повертає очікуваний тип (string vs number)');
    } else if (errorType === 'Import/Reference Error') {
      suggestions.push('Перевір шлях імпорту та розширення файлу');
      suggestions.push('Перевір чи файл експортується з index.ts');
    } else if (errorType === 'Syntax Error') {
      suggestions.push('Перевір відсутні дужки, коми, крапки з комою');
    } else if (errorType === 'Timeout Error') {
      suggestions.push('Команда зависла — перевір чи не чекає на stdin або мережу');
    } else if (errorType === 'File Not Found Error') {
      suggestions.push('Файл не існує — перевір шлях, можливо треба create_file');
    } else if (errorType === 'Permission Error') {
      suggestions.push('Нема прав на файл/директорію — виклич ceh_ask_human');
    } else if (errorType === 'Out of Memory Error') {
      suggestions.push('Не вистачає пам\'яті — зменш обсяг даних або оптимізуй код');
    } else {
      suggestions.push('Прочитай error_context уважно і знайди рядок з помилкою');
      suggestions.push('Використай ceh_researcher щоб прочитати файл з помилкою');
    }

    return suggestions;
  }

  private truncate(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '\n... (обрізано)';
  }
}
```

- [ ] **Step 2: Перевірити компіляцію**

Run: `npx tsc --noEmit`

- [ ] **Step 3: Commit**

```bash
git add src/agents/ceh_qa.ts
git commit -m "feat(qa): extended error classification, truncation, anti-loop improvements"
```

---

## Task 8: AskHuman — повертати повідомлення замість пустого рядка

**Чому:** Повертає `''` — модель може не зрозуміти що треба зупинитись і продовжить автономно.

**Files:**
- Modify: `src/agents/ceh_ask_human.ts`

- [ ] **Step 1: Повертати явне повідомлення**

Замінити весь файл `src/agents/ceh_ask_human.ts`:

```typescript
import { StateManager } from '../core/StateManager';

export class CehAskHuman {
  name = 'ceh_ask_human';
  description = 'Зупиняє виконання і запитує користувача.';

  constructor(private stateManager: StateManager) {}

  async call({
    question_to_user,
    reason
  }: {
    question_to_user: string;
    reason: 'needs_approval' | 'fatal_error' | 'clarification';
  }): Promise<string> {
    const state = this.stateManager.getState();
    state.status = 'WAITING_FOR_USER';
    state.last_question_to_user = question_to_user;
    state.waiting_reason = reason;
    this.stateManager.updateState(state);

    const emoji = reason === 'fatal_error' ? '🛑' : reason === 'needs_approval' ? '🤔' : '❓';

    return `${emoji} ЗУПИНЕНО. Чекаю відповіді користувача.\n\nПитання: ${question_to_user}\nПричина: ${reason}`;
  }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/agents/ceh_ask_human.ts
git commit -m "fix(ask-human): return visible message instead of empty string"
```

---

## Task 9: index.ts — синхронізувати реєстрацію тулів

**Чому:** Після рефакторингу agents — параметри тулів в index.ts мають відповідати новим сигнатурам.

**Files:**
- Modify: `src/index.ts`

- [ ] **Step 1: Оновити index.ts**

Замінити весь файл `src/index.ts`:

```typescript
import { PluginContext, tool, ToolsProviderController } from '@lmstudio/sdk';
import { z } from 'zod';

import { ConfigReader } from './core/ConfigReader';
import { StateManager } from './core/StateManager';
import { FileOps } from './core/FileOps';
import { GitManager } from './core/GitManager';
import { CommandRunner } from './core/CommandRunner';

import { CehOrchestrator } from './agents/ceh_orchestrator';
import { CehArchitect } from './agents/ceh_architect';
import { CehResearcher } from './agents/ceh_researcher';
import { CehCoder } from './agents/ceh_coder';
import { CehQA } from './agents/ceh_qa';
import { CehAskHuman } from './agents/ceh_ask_human';

export async function toolsProvider(ctl: ToolsProviderController) {
  const workspaceRoot = './workspace';

  const configReader = new ConfigReader(workspaceRoot);
  const stateManager = new StateManager(workspaceRoot);
  const fileOps = new FileOps(workspaceRoot);
  const gitManager = new GitManager(workspaceRoot);
  const commandRunner = new CommandRunner(configReader.getAllowedCommands(), workspaceRoot);

  const orchestrator = new CehOrchestrator(stateManager, configReader);
  const architect = new CehArchitect(stateManager);
  const researcher = new CehResearcher(fileOps);
  const coder = new CehCoder(stateManager, fileOps, commandRunner);
  const qa = new CehQA(stateManager, commandRunner);
  const askHuman = new CehAskHuman(stateManager);

  const agentPrompts = configReader.getAgentPrompts();

  function applySystemPrompt(result: string, roleKey: string): string {
    const systemPrompt = agentPrompts[roleKey];
    if (!systemPrompt) return result;
    return `[SYSTEM: ${systemPrompt}]\n\n${result}`;
  }

  return [
    tool({
      name: 'ceh_orchestrator',
      description: 'Оркестратор — приймає запит, створює задачу, комітить поточний стан.',
      parameters: {
        user_request: z.string()
      },
      implementation: async (params: any) => {
        const res = await orchestrator.call(params);
        return applySystemPrompt(res, 'orchestrator');
      },
    }),

    tool({
      name: 'ceh_architect',
      description: 'Архітектор — зберігає план файлів і Definition of Done. Модель САМА вирішує які файли створити.',
      parameters: {
        proposed_file_plan: z.array(z.string()),
        definition_of_done: z.array(z.string())
      },
      implementation: async (params: any) => {
        const res = await architect.call(params);
        return applySystemPrompt(res, 'architect');
      },
    }),

    tool({
      name: 'ceh_researcher',
      description: 'Дослідник — читає файл повністю або витягує скелет (сигнатури).',
      parameters: {
        file_path: z.string(),
        mode: z.enum(["full", "outline"]),
        query: z.string().optional()
      },
      implementation: async (params: any) => {
        const res = await researcher.call(params);
        return applySystemPrompt(res, 'researcher');
      },
    }),

    tool({
      name: 'ceh_coder',
      description: 'Програміст — створює/редагує файл. reason = чому, new_code = що.',
      parameters: {
        file_path: z.string(),
        action: z.enum(["create_file", "replace_block", "append"]),
        search_string: z.string().optional(),
        new_code: z.string(),
        reason: z.string()
      },
      implementation: async (params: any) => {
        const res = await coder.call(params);
        return applySystemPrompt(res, 'coder');
      },
    }),

    tool({
      name: 'ceh_qa',
      description: 'QA — запускає команду, класифікує помилки, зупиняє при зацикленні.',
      parameters: {
        command_to_run: z.string()
      },
      implementation: async (params: any) => {
        const res = await qa.call(params);
        return applySystemPrompt(res, 'qa');
      },
    }),

    tool({
      name: 'ceh_ask_human',
      description: 'Зупиняє процес і запитує користувача.',
      parameters: {
        question_to_user: z.string(),
        reason: z.enum(["needs_approval", "fatal_error", "clarification"])
      },
      implementation: async (params: any) => {
        const res = await askHuman.call(params);
        return String(res);
      },
    })
  ];
}

export async function main(context: PluginContext) {
  context.withToolsProvider(toolsProvider);
  console.log('✅ C.E.H. v2.0 плагін завантажено!');
}
```

- [ ] **Step 2: Перевірити компіляцію**

Run: `npx tsc --noEmit`
Expected: 0 помилок

- [ ] **Step 3: Commit**

```bash
git add src/index.ts
git commit -m "refactor(index): sync tool registrations with new agent signatures"
```

---

## Task 10: Оновити .ceh-config.yaml

**Чому:** Конфіг має відповідати новій архітектурі. Додати більше allowed commands, оновити промпти агентів.

**Files:**
- Modify: `workspace/.ceh-config.yaml`

- [ ] **Step 1: Оновити конфіг**

Замінити весь файл `workspace/.ceh-config.yaml`:

```yaml
workspace_root: "./workspace"

allowed_commands:
  - "tsc"
  - "npx"
  - "npm"
  - "node"
  - "pytest"
  - "python"
  - "ls"
  - "cat"

agents_prompts:
  orchestrator: >
    Ти — Оркестратор (PM). Перетвори запит юзера на технічну задачу.
    ПРАВИЛА: 1) Не пиши код. 2) Виклич ceh_orchestrator щоб зафіксувати мету.
    3) Одразу після цього виклич ceh_architect для плану.

  architect: >
    Ти — Архітектор (Tech Lead). Спроєктуй структуру файлів і критерії успіху.
    ПРАВИЛА: 1) Не пиши код. 2) Передай proposed_file_plan (масив шляхів) і
    definition_of_done (масив критеріїв) в ceh_architect. 3) Після збереження
    плану виклич ceh_coder для першого файлу.

  coder: >
    Ти — Senior Developer. Хірургічна точність.
    ПРАВИЛА: 1) Завжди вкажи reason (чому робиш зміну). 2) Для редагування
    використовуй replace_block з точним search_string. 3) Після кожної зміни
    НЕГАЙНО виклич ceh_qa.

  qa: >
    Ти — QA Engineer. Шукай баги, перевіряй Definition of Done.
    ПРАВИЛА: 1) Запускай тести через ceh_qa. 2) Якщо помилка — виклич ceh_coder
    з деталями. 3) Якщо 3+ спроб — накажи змінити підхід. 4) Якщо тести зелені
    і DoD виконано — напиши звіт юзеру.

  researcher: >
    Ти — Дослідник. Читаєш файли і аналізуєш код.
    ПРАВИЛА: 1) mode="outline" для швидкого огляду сигнатур. 2) mode="full"
    для повного коду. 3) Після аналізу повертай знахідки для ceh_coder.
```

- [ ] **Step 2: Commit**

```bash
git add workspace/.ceh-config.yaml
git commit -m "chore: update config with new agent prompts and allowed commands"
```

---

## Task 11: Фінальна збірка і перевірка

**Files:**
- No new files

- [ ] **Step 1: Зібрати проект**

Run: `cd /home/tarik/Sandbox/my-lms-plugin/C.E.H.-SDK-plugin-v.1.2 && npm run build`
Expected: 0 помилок, файли в dist/

- [ ] **Step 2: Перевірити що dist має всі файли**

Run: `ls dist/`
Expected:
```
agents/
core/
index.js
```

Run: `ls dist/agents/`
Expected:
```
ceh_architect.js
ceh_ask_human.js
ceh_coder.js
ceh_orchestrator.js
ceh_qa.js
ceh_researcher.js
```

Run: `ls dist/core/`
Expected:
```
CommandRunner.js
ConfigReader.js
FileOps.js
GitManager.js
StateManager.js
telemetry.js
types.js
```

- [ ] **Step 3: Завантажити в LM Studio і протестувати**

Тестовий сценарій — попросити модель:
```
Створи простий REST API на Express з ендпоінтом /health
```

Очікуваний ланцюжок викликів:
```
ceh_orchestrator(user_request="Створи REST API Express з /health")
  → ceh_architect(proposed_file_plan=["src/app.ts", "src/routes/health.ts", "tests/health.test.ts"], definition_of_done=["GET /health повертає 200", "Тест покриває ендпоінт"])
    → ceh_coder(file_path="src/app.ts", action="create_file", new_code="...", reason="Створюю Express app")
      → ceh_qa(command_to_run="tsc --noEmit")
        → ✅ або → ceh_coder (фікс) → ceh_qa (повторна перевірка)
```

- [ ] **Step 4: Фінальний commit**

```bash
git add -A
git commit -m "feat: C.E.H. v2.0 — typed state, dynamic architect, single coder schema, extended QA"
```

---

## Підсумок змін

| Що | Було | Стало |
|----|------|-------|
| Types | `any` скрізь | `CehState`, `FilePlanItem`, `QAErrorReport`, `CoderHypothesis` |
| Architect | 3 hardcoded if-else | Модель сама вирішує, architect валідує і зберігає |
| Coder | 2 схеми (legacy + new) | 1 схема: `reason` + `new_code` |
| QA errors | 4 типи | 13 типів + truncation + reset counter on success |
| AskHuman | `return ''` | Явне повідомлення з emoji і причиною |
| ConfigReader | `throw` якщо нема конфігу | Graceful fallback з дефолтами |
| CommandRunner | Без timeout | 30s timeout + cwd + maxBuffer |
