"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.toolsProvider = toolsProvider;
exports.main = main;
const sdk_1 = require("@lmstudio/sdk");
const zod_1 = require("zod");
const ConfigReader_1 = require("./core/ConfigReader");
const StateManager_1 = require("./core/StateManager");
const FileOps_1 = require("./core/FileOps");
const GitManager_1 = require("./core/GitManager");
const CommandRunner_1 = require("./core/CommandRunner");
const ceh_orchestrator_1 = require("./agents/ceh_orchestrator");
const ceh_architect_1 = require("./agents/ceh_architect");
const ceh_researcher_1 = require("./agents/ceh_researcher");
const ceh_coder_1 = require("./agents/ceh_coder");
const ceh_qa_1 = require("./agents/ceh_qa");
const ceh_ask_human_1 = require("./agents/ceh_ask_human");
async function toolsProvider(ctl) {
    const workspaceRoot = './workspace';
    const configReader = new ConfigReader_1.ConfigReader(workspaceRoot);
    const stateManager = new StateManager_1.StateManager(workspaceRoot);
    const fileOps = new FileOps_1.FileOps(workspaceRoot);
    const gitManager = new GitManager_1.GitManager(workspaceRoot);
    const commandRunner = new CommandRunner_1.CommandRunner(configReader.getAllowedCommands());
    const orchestrator = new ceh_orchestrator_1.CehOrchestrator(stateManager, configReader);
    const architect = new ceh_architect_1.CehArchitect(stateManager);
    const researcher = new ceh_researcher_1.CehResearcher(fileOps);
    const coder = new ceh_coder_1.CehCoder(stateManager, fileOps, commandRunner);
    const qa = new ceh_qa_1.CehQA(stateManager, commandRunner);
    const askHuman = new ceh_ask_human_1.CehAskHuman(stateManager);
    const agentPrompts = configReader.getAgentPrompts();
    function applySystemPrompt(result, roleKey) {
        if (!result)
            return "";
        const systemPrompt = agentPrompts[roleKey];
        if (!systemPrompt) {
            console.warn(`⚠️ Промпт для агента '${roleKey}' не знайдено в конфігу.`);
            return String(result);
        }
        return `[SYSTEM: ${systemPrompt}]\n\n${result}`;
    }
    // РЕЄСТРАЦІЯ ІНСТРУМЕНТІВ (БЕЗ z.object, ТІЛЬКИ ПРЯМІ ПОЛЯ)
    return [
        (0, sdk_1.tool)({
            name: 'ceh_orchestrator',
            description: 'Оркестратор C.E.H. — приймає запит користувача і розподіляє завдання.',
            parameters: {
                user_request: zod_1.z.string()
            },
            implementation: async (params) => {
                const res = await orchestrator.call(params);
                return applySystemPrompt(res, 'orchestrator');
            },
        }),
        (0, sdk_1.tool)({
            name: 'ceh_architect',
            description: 'Архітектор — формує структуру проекту, генерує плани.',
            parameters: {
                proposed_file_plan: zod_1.z.array(zod_1.z.string()),
                definition_of_done: zod_1.z.array(zod_1.z.string())
            },
            implementation: async (params) => {
                const res = await architect.call(params);
                return applySystemPrompt(res, 'architect');
            },
        }),
        (0, sdk_1.tool)({
            name: 'ceh_researcher',
            description: 'Дослідник — шукає інформацію в мережі або локальних файлах.',
            parameters: {
                file_path: zod_1.z.string(),
                mode: zod_1.z.enum(["full", "outline"]),
                query: zod_1.z.string().optional()
            },
            implementation: async (params) => {
                const res = await researcher.call(params);
                return applySystemPrompt(res, 'researcher');
            },
        }),
        (0, sdk_1.tool)({
            name: 'ceh_coder',
            description: 'Програміст — генерує та редагує код за запитом. Працюй з new_hypotheses замість fix_hypothesis/new_code для точнішої діагностики.',
            parameters: {
                file_path: zod_1.z.string(),
                action: zod_1.z.enum(["create_file", "replace_block", "append"]),
                fix_hypothesis: zod_1.z.string().optional(), // Залишаємо для сумісності
                search_string: zod_1.z.string().optional(),
                new_code: zod_1.z.string().optional(),
                new_hypotheses: zod_1.z.array(zod_1.z.object({
                    reason: zod_1.z.string(),
                    code: zod_1.z.string()
                })).optional()
            },
            implementation: async (params) => {
                const res = await coder.call(params);
                return applySystemPrompt(res, 'coder');
            },
        }),
        (0, sdk_1.tool)({
            name: 'ceh_qa',
            description: 'Тестувальник — виконує тести, перевіряє роботоспроможність коду.',
            parameters: {
                command_to_run: zod_1.z.string()
            },
            implementation: async (params) => {
                const res = await qa.call(params);
                return applySystemPrompt(res, 'qa');
            },
        }),
        (0, sdk_1.tool)({
            name: 'ceh_ask_human',
            description: 'Запитати людину — зупиняє автоматичний процес і чекає на ввід.',
            parameters: {
                question_to_user: zod_1.z.string(),
                reason: zod_1.z.enum(["needs_approval", "fatal_error", "clarification"])
            },
            implementation: async (params) => {
                const res = await askHuman.call(params);
                return String(res);
            },
        })
    ];
}
async function main(context) {
    context.withToolsProvider(toolsProvider);
    console.log('✅ C.E.H. плагін завантажено та інструменти зареєстровано!');
}
