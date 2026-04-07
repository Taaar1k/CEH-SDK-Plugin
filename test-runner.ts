import { ConfigReader } from './src/core/ConfigReader';
import { StateManager } from './src/core/StateManager';

// Імітація робочого середовища
const workspaceRoot = '/home/tarik/Sandbox/my-lms-plugin/C.E.H./ceh-plugin/workspace';
const config = new ConfigReader(workspaceRoot);
const state = new StateManager(workspaceRoot);

console.log('✅ Конфіг завантажено:', config.getWorkspaceRoot());
console.log('✅ Стан ініціалізований:', state.getState());

// Імітація ceh_orchestrator
state.updateState({
  task_id: 'ceh-test-1',
  status: 'IN_PROGRESS',
  current_phase: 'INITIAL',
  definition_of_done: [],
  file_plan: [],
  iteration_count: 0,
  current_error_context: '',
});

console.log('🔄 ceh_orchestrator: завдання створено');

// Імітація ceh_architect
state.updateState({
  ...state.getState(),
  current_phase: 'PLANNING',
  file_plan: [{ path: 'src/auth.ts', status: 'pending' }],
  definition_of_done: ['Файл auth.ts існує', 'Тест пройдено'],
});

console.log('🧠 ceh_architect: план затверджено');

// Імітація ceh_coder
const current = state.getState();
if (current.file_plan[0]?.path === 'src/auth.ts') {
  // Це ти вже можеш тестувати — якби був файл, ти б записав його через FileOps
  console.log('✏️ ceh_coder: симуляція створення auth.ts');
}

// Імітація ceh_qa (з імітацією помилки)
state.updateState({
  ...current,
  iteration_count: 3, // три спроби — має бути попередження
  current_error_context: 'Type error: string is not number',
});

console.log('🧪 ceh_qa: імітуємо помилку (3-тя спроба) → повинно вивести: "Увага, 3-тя спроба..."');

// Ти можеш додавати тут будь-які сценарії — і тестувати їх у реальному часі!
