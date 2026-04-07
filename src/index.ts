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
