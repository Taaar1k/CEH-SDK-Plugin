"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/core/ConfigReader.ts
var fs, path, yaml, DEFAULT_CONFIG, ConfigReader;
var init_ConfigReader = __esm({
  "src/core/ConfigReader.ts"() {
    "use strict";
    fs = __toESM(require("fs"));
    path = __toESM(require("path"));
    try {
      yaml = require("yaml");
    } catch {
      yaml = null;
    }
    DEFAULT_CONFIG = {
      workspace_root: "./workspace",
      allowed_commands: ["tsc", "npm", "node", "pytest", "npx"],
      agents_prompts: {}
    };
    ConfigReader = class {
      config;
      configPath;
      constructor(workspaceRoot) {
        this.configPath = path.join(workspaceRoot, ".ceh-config.yaml");
        this.config = this.loadConfig();
      }
      loadConfig() {
        if (!fs.existsSync(this.configPath)) {
          console.warn(`\u26A0\uFE0F \u041A\u043E\u043D\u0444\u0456\u0433 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E: ${this.configPath}. \u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u044E \u0434\u0435\u0444\u043E\u043B\u0442\u043D\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F.`);
          return { ...DEFAULT_CONFIG };
        }
        try {
          const configContent = fs.readFileSync(this.configPath, "utf8");
          if (yaml) {
            const parsed = yaml.parse(configContent);
            return {
              workspace_root: parsed.workspace_root || DEFAULT_CONFIG.workspace_root,
              allowed_commands: parsed.allowed_commands || DEFAULT_CONFIG.allowed_commands,
              agents_prompts: parsed.agents_prompts || DEFAULT_CONFIG.agents_prompts
            };
          } else {
            console.warn("\u26A0\uFE0F yaml \u043F\u0430\u043A\u0435\u0442 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E. \u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u044E \u0434\u0435\u0444\u043E\u043B\u0442\u043D\u0456 \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F.");
            return { ...DEFAULT_CONFIG };
          }
        } catch (e) {
          console.error(`\u274C \u041F\u043E\u043C\u0438\u043B\u043A\u0430 \u0447\u0438\u0442\u0430\u043D\u043D\u044F \u043A\u043E\u043D\u0444\u0456\u0433\u0443: ${e instanceof Error ? e.message : String(e)}. \u0414\u0435\u0444\u043E\u043B\u0442.`);
          return { ...DEFAULT_CONFIG };
        }
      }
      getWorkspaceRoot() {
        return this.config.workspace_root;
      }
      getAllowedCommands() {
        return this.config.allowed_commands;
      }
      getAgentPrompts() {
        return this.config.agents_prompts;
      }
    };
  }
});

// src/core/StateManager.ts
var fs2, path2, StateManager;
var init_StateManager = __esm({
  "src/core/StateManager.ts"() {
    "use strict";
    fs2 = __toESM(require("fs"));
    path2 = __toESM(require("path"));
    StateManager = class {
      statePath;
      constructor(workspaceRoot) {
        this.statePath = path2.join(workspaceRoot, ".ceh-state.json");
      }
      getState() {
        if (!fs2.existsSync(this.statePath)) {
          return this.resetState();
        }
        const content = fs2.readFileSync(this.statePath, "utf8");
        try {
          return JSON.parse(content);
        } catch (e) {
          console.error("\u041F\u043E\u043C\u0438\u043B\u043A\u0430 \u043F\u0430\u0440\u0441\u0438\u043D\u0433\u0443 .ceh-state.json, \u0441\u043A\u0438\u0434\u0430\u044E \u0434\u043E \u043F\u043E\u0447\u0430\u0442\u043A\u043E\u0432\u043E\u0433\u043E \u0441\u0442\u0430\u043D\u0443.");
          return this.resetState();
        }
      }
      updateState(newState) {
        const tempPath = this.statePath + ".tmp";
        try {
          fs2.writeFileSync(tempPath, JSON.stringify(newState, null, 2), "utf8");
          fs2.renameSync(tempPath, this.statePath);
        } catch (e) {
          throw new Error(`\u041D\u0435\u043C\u043E\u0436\u043B\u0438\u0432\u043E \u043E\u043D\u043E\u0432\u0438\u0442\u0438 \u0441\u0442\u0430\u043D: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      resetState() {
        const initialState = {
          task_id: `ceh-${Date.now()}`,
          status: "IN_PROGRESS",
          current_phase: "INITIAL",
          definition_of_done: [],
          file_plan: [],
          iteration_count: 0,
          current_error_context: ""
        };
        this.updateState(initialState);
        return initialState;
      }
    };
  }
});

// src/core/FileOps.ts
var fs3, path3, FileOps;
var init_FileOps = __esm({
  "src/core/FileOps.ts"() {
    "use strict";
    fs3 = __toESM(require("fs"));
    path3 = __toESM(require("path"));
    FileOps = class {
      workspaceRoot;
      constructor(workspaceRoot) {
        this.workspaceRoot = path3.resolve(workspaceRoot);
      }
      validatePath(filePath) {
        const fullPath = path3.resolve(this.workspaceRoot, filePath);
        if (!fullPath.startsWith(this.workspaceRoot)) {
          throw new Error("Access Denied: Path traversal detected.");
        }
        return fullPath;
      }
      readFileSafe(filePath) {
        const fullPath = this.validatePath(filePath);
        if (!fs3.existsSync(fullPath)) {
          throw new Error(`File not found: ${filePath}`);
        }
        return fs3.readFileSync(fullPath, "utf8");
      }
      writeFileSafe(filePath, content) {
        const fullPath = this.validatePath(filePath);
        const dir = path3.dirname(fullPath);
        if (!fs3.existsSync(dir)) {
          fs3.mkdirSync(dir, { recursive: true });
        }
        fs3.writeFileSync(fullPath, content, "utf8");
      }
      extractOutline(content) {
        const pattern = /^(?:\s*export\s+)?(class|interface|type|function|const|let|var)\s+(\w+)\s*[\{\(]/gm;
        let match;
        const lines = [];
        while ((match = pattern.exec(content)) !== null) {
          lines.push(match[0].trim());
        }
        return lines.join("\n");
      }
      fileExists(filePath) {
        const fullPath = this.validatePath(filePath);
        return fs3.existsSync(fullPath);
      }
    };
  }
});

// src/core/GitManager.ts
var import_simple_git, path4, GitManager;
var init_GitManager = __esm({
  "src/core/GitManager.ts"() {
    "use strict";
    import_simple_git = require("simple-git");
    path4 = __toESM(require("path"));
    GitManager = class {
      repoPath;
      git;
      constructor(workspaceRoot) {
        this.repoPath = path4.resolve(workspaceRoot);
        const options = {
          baseDir: this.repoPath,
          binary: "git",
          maxConcurrentProcesses: 6,
          trimmed: false
        };
        this.git = (0, import_simple_git.simpleGit)(options);
      }
      async initIfNeeded() {
        try {
          const isGitRepo = await this.git.checkIsRepo();
          if (!isGitRepo) {
            await this.git.init();
            console.log("Git \u0440\u0435\u043F\u043E\u0437\u0438\u0442\u043E\u0440\u0456\u0439 \u0456\u043D\u0456\u0446\u0456\u0430\u043B\u0456\u0437\u043E\u0432\u0430\u043D\u0438\u0439.");
          }
        } catch (e) {
          throw new Error(`\u041F\u043E\u043C\u0438\u043B\u043A\u0430 \u0456\u043D\u0456\u0446\u0456\u0430\u043B\u0456\u0437\u0430\u0446\u0456\u0457 Git: ${e instanceof Error ? e.message : String(e)}`);
        }
      }
      async commitCurrentState(message) {
        await this.initIfNeeded();
        await this.git.add(".");
        await this.git.commit(message);
        console.log(`\u0417\u043C\u0456\u043D\u0438 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E: ${message}`);
      }
      async resetToLastCommit() {
        await this.initIfNeeded();
        await this.git.reset(["--hard"]);
        console.log("\u0412\u0456\u0434\u043A\u0430\u0442 \u0434\u043E \u043E\u0441\u0442\u0430\u043D\u043D\u044C\u043E\u0433\u043E \u043A\u043E\u043C\u0456\u0442\u0443 \u0432\u0438\u043A\u043E\u043D\u0430\u043D\u043E.");
      }
    };
  }
});

// src/core/CommandRunner.ts
var import_child_process, CommandRunner;
var init_CommandRunner = __esm({
  "src/core/CommandRunner.ts"() {
    "use strict";
    import_child_process = require("child_process");
    CommandRunner = class {
      allowedCommands;
      defaultCwd;
      timeoutMs;
      constructor(allowedCommands, cwd = ".", timeoutMs = 3e4) {
        this.allowedCommands = allowedCommands;
        this.defaultCwd = cwd;
        this.timeoutMs = timeoutMs;
      }
      runCommand(command, cwd) {
        return new Promise((resolve3) => {
          const cmdName = command.split(" ")[0];
          if (!this.allowedCommands.includes(cmdName)) {
            resolve3({
              stdout: "",
              stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(", ")}`
            });
            return;
          }
          (0, import_child_process.exec)(command, {
            cwd: cwd || this.defaultCwd,
            timeout: this.timeoutMs,
            maxBuffer: 1024 * 1024
            // 1MB
          }, (error, stdout, stderr) => {
            if (error && error.killed) {
              resolve3({
                stdout: "",
                stderr: `TIMEOUT: Command '${command}' killed after ${this.timeoutMs}ms`
              });
              return;
            }
            resolve3({ stdout, stderr });
          });
        });
      }
    };
  }
});

// src/agents/ceh_orchestrator.ts
var CehOrchestrator;
var init_ceh_orchestrator = __esm({
  "src/agents/ceh_orchestrator.ts"() {
    "use strict";
    init_GitManager();
    CehOrchestrator = class {
      constructor(stateManager, configReader) {
        this.stateManager = stateManager;
        this.configReader = configReader;
      }
      name = "ceh_orchestrator";
      description = "\u041F\u0440\u0438\u0439\u043C\u0430\u0454 \u0437\u0430\u043F\u0438\u0442 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430. \u0406\u043D\u0456\u0446\u0456\u0430\u043B\u0456\u0437\u0443\u0454 \u043D\u043E\u0432\u0443 \u0437\u0430\u0434\u0430\u0447\u0443, \u0440\u043E\u0431\u0438\u0442\u044C git commit \u0456 \u043F\u0435\u0440\u0435\u0434\u0430\u0454 \u043A\u0435\u0440\u0443\u0432\u0430\u043D\u043D\u044F \u0430\u0440\u0445\u0456\u0442\u0435\u043A\u0442\u043E\u0440\u0443.";
      async call({ user_request }) {
        const gitManager = new GitManager(this.configReader.getWorkspaceRoot());
        await gitManager.initIfNeeded();
        await gitManager.commitCurrentState(`Auto-save before task: ${user_request.substring(0, 50)}...`);
        this.stateManager.resetState();
        return "[SYSTEM: \u0422\u0438 \u041E\u0440\u043A\u0435\u0441\u0442\u0440\u0430\u0442\u043E\u0440. \u0422\u0432\u043E\u044F \u043C\u0435\u0442\u0430 - \u0440\u043E\u0437\u0431\u0438\u0442\u0438 \u0437\u0430\u043F\u0438\u0442 \u044E\u0437\u0435\u0440\u0430 \u043D\u0430 \u0437\u0440\u043E\u0437\u0443\u043C\u0456\u043B\u0443 \u0437\u0430\u0434\u0430\u0447\u0443 (Task).]\n\n\u0417\u0430\u0434\u0430\u0447\u0430 \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u0430. \u0412\u0438\u043A\u043B\u0438\u0447 ceh_architect \u0434\u043B\u044F \u0441\u043A\u043B\u0430\u0434\u0430\u043D\u043D\u044F \u043F\u043B\u0430\u043D\u0443.";
      }
    };
  }
});

// src/agents/ceh_architect.ts
var CehArchitect;
var init_ceh_architect = __esm({
  "src/agents/ceh_architect.ts"() {
    "use strict";
    CehArchitect = class {
      constructor(stateManager) {
        this.stateManager = stateManager;
      }
      name = "ceh_architect";
      description = "\u0410\u043D\u0430\u043B\u0456\u0437\u0443\u0454 \u0437\u0430\u043F\u0438\u0442 \u0456 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454 \u043F\u043B\u0430\u043D \u0444\u0430\u0439\u043B\u0456\u0432 + \u043A\u0440\u0438\u0442\u0435\u0440\u0456\u0457 \u0443\u0441\u043F\u0456\u0445\u0443 (Definition of Done). \u041C\u043E\u0434\u0435\u043B\u044C \u0421\u0410\u041C\u0410 \u0432\u0438\u0440\u0456\u0448\u0443\u0454 \u044F\u043A\u0456 \u0444\u0430\u0439\u043B\u0438 \u0441\u0442\u0432\u043E\u0440\u0438\u0442\u0438.";
      async call({
        proposed_file_plan,
        definition_of_done
      }) {
        if (!proposed_file_plan || proposed_file_plan.length === 0) {
          return "\u041F\u041E\u041C\u0418\u041B\u041A\u0410: proposed_file_plan \u043F\u043E\u0440\u043E\u0436\u043D\u0456\u0439. \u041F\u0435\u0440\u0435\u0434\u0430\u0439 \u043C\u0430\u0441\u0438\u0432 \u0448\u043B\u044F\u0445\u0456\u0432 \u0434\u043E \u0444\u0430\u0439\u043B\u0456\u0432, \u044F\u043A\u0456 \u0442\u0440\u0435\u0431\u0430 \u0441\u0442\u0432\u043E\u0440\u0438\u0442\u0438/\u0437\u043C\u0456\u043D\u0438\u0442\u0438.";
        }
        if (!definition_of_done || definition_of_done.length === 0) {
          return "\u041F\u041E\u041C\u0418\u041B\u041A\u0410: definition_of_done \u043F\u043E\u0440\u043E\u0436\u043D\u0456\u0439. \u041F\u0435\u0440\u0435\u0434\u0430\u0439 \u043C\u0430\u0441\u0438\u0432 \u043A\u0440\u0438\u0442\u0435\u0440\u0456\u0457\u0432 \u0443\u0441\u043F\u0456\u0445\u0443.";
        }
        const invalidPaths = proposed_file_plan.filter((p) => !p.includes("/") && !p.includes("."));
        if (invalidPaths.length > 0) {
          return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041D\u0435\u0432\u0430\u043B\u0456\u0434\u043D\u0456 \u0448\u043B\u044F\u0445\u0438: ${invalidPaths.join(", ")}. \u041A\u043E\u0436\u0435\u043D \u0448\u043B\u044F\u0445 \u043C\u0430\u0454 \u043C\u0456\u0441\u0442\u0438\u0442\u0438 \u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u0456\u044E \u0442\u0430 \u0440\u043E\u0437\u0448\u0438\u0440\u0435\u043D\u043D\u044F (\u043D\u0430\u043F\u0440. src/auth.ts).`;
        }
        const state = this.stateManager.getState();
        state.file_plan = proposed_file_plan.map((p) => ({ path: p, status: "pending" }));
        state.definition_of_done = definition_of_done;
        state.current_phase = "CODING";
        this.stateManager.updateState(state);
        const planList = proposed_file_plan.map((p) => `- \`${p}\``).join("\n");
        const dodList = definition_of_done.map((d) => `- ${d}`).join("\n");
        return `[SYSTEM: \u0422\u0438 \u0410\u0440\u0445\u0456\u0442\u0435\u043A\u0442\u043E\u0440. \u041F\u043B\u0430\u043D \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E \u0432 \u0441\u0442\u0435\u0439\u0442.]

\u2705 \u041F\u043B\u0430\u043D (${proposed_file_plan.length} \u0444\u0430\u0439\u043B\u0456\u0432):
${planList}

\u{1F3AF} Definition of Done:
${dodList}

\u27A1\uFE0F \u0412\u0438\u043A\u043B\u0438\u0447 ceh_coder \u0434\u043B\u044F \u043F\u0435\u0440\u0448\u043E\u0433\u043E \u0444\u0430\u0439\u043B\u0443: \`${proposed_file_plan[0]}\`
\u0410\u0431\u043E ceh_researcher, \u044F\u043A\u0449\u043E \u0442\u0440\u0435\u0431\u0430 \u0441\u043F\u043E\u0447\u0430\u0442\u043A\u0443 \u0432\u0438\u0432\u0447\u0438\u0442\u0438 \u0456\u0441\u043D\u0443\u044E\u0447\u0438\u0439 \u043A\u043E\u0434.`;
      }
    };
  }
});

// src/agents/ceh_researcher.ts
var CehResearcher;
var init_ceh_researcher = __esm({
  "src/agents/ceh_researcher.ts"() {
    "use strict";
    CehResearcher = class {
      constructor(fileOps) {
        this.fileOps = fileOps;
      }
      name = "ceh_researcher";
      description = "\u0427\u0438\u0442\u0430\u0454 \u0444\u0430\u0439\u043B \u0456 \u043F\u043E\u0432\u0435\u0440\u0442\u0430\u0454 \u0439\u043E\u0433\u043E \u0432\u043C\u0456\u0441\u0442 \u0430\u0431\u043E \u0441\u043A\u0435\u043B\u0435\u0442 (\u0441\u0438\u0433\u043D\u0430\u0442\u0443\u0440\u0438). \u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0439 \u0434\u043B\u044F \u0430\u043D\u0430\u043B\u0456\u0437\u0443 \u0456\u0441\u043D\u0443\u044E\u0447\u043E\u0433\u043E \u043A\u043E\u0434\u0443 \u043F\u0435\u0440\u0435\u0434 \u0440\u0435\u0434\u0430\u0433\u0443\u0432\u0430\u043D\u043D\u044F\u043C.";
      async call({
        file_path,
        mode,
        query
      }) {
        if (!file_path || !file_path.trim()) {
          return '\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041F\u043E\u043B\u0435 "file_path" \u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u0435.';
        }
        try {
          const content = this.fileOps.readFileSafe(file_path);
          if (mode === "outline") {
            return this.fileOps.extractOutline(content);
          } else {
            return content;
          }
        } catch (error) {
          return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0444\u0430\u0439\u043B ${file_path}: ${error instanceof Error ? error.message : String(error)}`;
        }
      }
    };
  }
});

// src/core/telemetry.ts
function traceAgentCall(agentName, callback) {
  return tracer.startActiveSpan(`ceh.${agentName}`, async (span) => {
    try {
      const result = await callback();
      span.setStatus({ code: 0 });
      return result;
    } catch (error) {
      span.setStatus({ code: 2, message: error instanceof Error ? error.message : "Unknown error" });
      throw error;
    } finally {
      span.end();
    }
  });
}
var import_sdk_trace_node, import_resources, import_semantic_conventions, provider, tracer;
var init_telemetry = __esm({
  "src/core/telemetry.ts"() {
    "use strict";
    import_sdk_trace_node = require("@opentelemetry/sdk-trace-node");
    import_resources = require("@opentelemetry/resources");
    import_semantic_conventions = require("@opentelemetry/semantic-conventions");
    provider = new import_sdk_trace_node.NodeTracerProvider({
      resource: (0, import_resources.resourceFromAttributes)({
        [import_semantic_conventions.SEMRESATTRS_SERVICE_NAME]: "ceh-agent"
      })
    });
    provider.register();
    tracer = provider.getTracer("ceh-agent");
  }
});

// src/agents/ceh_coder.ts
var CehCoder;
var init_ceh_coder = __esm({
  "src/agents/ceh_coder.ts"() {
    "use strict";
    init_telemetry();
    CehCoder = class {
      constructor(stateManager, fileOps, commandRunner) {
        this.stateManager = stateManager;
        this.fileOps = fileOps;
        this.commandRunner = commandRunner;
      }
      name = "ceh_coder";
      description = "\u0421\u0442\u0432\u043E\u0440\u044E\u0454 \u0430\u0431\u043E \u0440\u0435\u0434\u0430\u0433\u0443\u0454 \u0444\u0430\u0439\u043B. \u0414\u043B\u044F \u043A\u043E\u0436\u043D\u043E\u0457 \u0437\u043C\u0456\u043D\u0438 \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u0430 \u0433\u0456\u043F\u043E\u0442\u0435\u0437\u0430 (reason) \u0442\u0430 \u043A\u043E\u0434 (code).";
      async call({
        file_path,
        action,
        search_string,
        new_code,
        reason
      }) {
        return traceAgentCall("coder", async () => {
          if (!reason || reason.trim().length < 10) {
            return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041F\u043E\u043B\u0435 "reason" \u043E\u0431\u043E\u0432'\u044F\u0437\u043A\u043E\u0432\u0435 (\u043C\u0456\u043D. 10 \u0441\u0438\u043C\u0432\u043E\u043B\u0456\u0432). \u041F\u043E\u044F\u0441\u043D\u0438 \u0427\u041E\u041C\u0423 \u0442\u0438 \u0440\u043E\u0431\u0438\u0448 \u0446\u044E \u0437\u043C\u0456\u043D\u0443.`;
          }
          if (!new_code || new_code.trim().length === 0) {
            return '\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041F\u043E\u043B\u0435 "new_code" \u043F\u043E\u0440\u043E\u0436\u043D\u0454. \u041F\u0435\u0440\u0435\u0434\u0430\u0439 \u043A\u043E\u0434.';
          }
          if (action === "replace_block" && (!search_string || search_string.trim().length === 0)) {
            return '\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u0414\u043B\u044F "replace_block" \u043F\u043E\u0442\u0440\u0456\u0431\u0435\u043D "search_string" \u2014 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442 \u043A\u043E\u0434\u0443 \u044F\u043A\u0438\u0439 \u0437\u0430\u043C\u0456\u043D\u0438\u0442\u0438.';
          }
          const state = this.stateManager.getState();
          state.last_fix_hypothesis = reason;
          try {
            this.applyCode(file_path, action, new_code, search_string);
            this.markFileCompleted(state, file_path);
            this.stateManager.updateState(state);
            return "[SYSTEM: \u0417\u043C\u0456\u043D\u0430 \u0437\u0430\u0441\u0442\u043E\u0441\u043E\u0432\u0430\u043D\u0430.]\n\n\u2705 \u0424\u0430\u0439\u043B \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u043E. \u0412\u0418\u041A\u041B\u0418\u0427 ceh_qa \u0414\u041B\u042F \u041F\u0415\u0420\u0415\u0412\u0406\u0420\u041A\u0418.";
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            if (msg.includes("\u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432")) {
              return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: ${msg}
\u041F\u043E\u0440\u0430\u0434\u0430: \u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u0430\u0439 ceh_researcher \u0449\u043E\u0431 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0444\u0430\u0439\u043B \u0456 \u0437\u043D\u0430\u0439\u0442\u0438 \u0442\u043E\u0447\u043D\u0438\u0439 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442.`;
            }
            return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: ${msg}`;
          }
        });
      }
      applyCode(filePath, action, newCode, searchString) {
        if (action === "create_file") {
          this.fileOps.writeFileSafe(filePath, newCode);
          return;
        }
        const currentContent = this.fileOps.readFileSafe(filePath);
        if (action === "replace_block") {
          if (!currentContent.includes(searchString)) {
            throw new Error(`\u0428\u043C\u0430\u0442\u043E\u043A \u043A\u043E\u0434\u0443 \u0434\u043B\u044F \u0437\u0430\u043C\u0456\u043D\u0438 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432 ${filePath}. \u0421\u043F\u0440\u043E\u0431\u0443\u0439 \u0442\u043E\u0447\u043D\u0456\u0448\u0438\u0439 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442.`);
          }
          this.fileOps.writeFileSafe(filePath, currentContent.replace(searchString, newCode));
          return;
        }
        if (action === "append") {
          this.fileOps.writeFileSafe(filePath, currentContent + "\n" + newCode);
          return;
        }
        throw new Error(`\u041D\u0435\u0432\u0456\u0434\u043E\u043C\u0430 \u0434\u0456\u044F: ${action}`);
      }
      markFileCompleted(state, filePath) {
        const idx = state.file_plan.findIndex((f) => f.path === filePath);
        if (idx >= 0) {
          state.file_plan[idx].status = "completed";
        } else {
          state.file_plan.push({ path: filePath, status: "completed" });
        }
      }
    };
  }
});

// src/agents/ceh_qa.ts
var CehQA;
var init_ceh_qa = __esm({
  "src/agents/ceh_qa.ts"() {
    "use strict";
    init_telemetry();
    CehQA = class {
      constructor(stateManager, commandRunner) {
        this.stateManager = stateManager;
        this.commandRunner = commandRunner;
      }
      name = "ceh_qa";
      description = "\u0417\u0430\u043F\u0443\u0441\u043A\u0430\u0454 \u0442\u0435\u0441\u0442\u0438, \u043A\u043B\u0430\u0441\u0438\u0444\u0456\u043A\u0443\u0454 \u043F\u043E\u043C\u0438\u043B\u043A\u0438, \u0437\u0443\u043F\u0438\u043D\u044F\u0454 \u043F\u0440\u0438 \u0437\u0430\u0446\u0438\u043A\u043B\u0435\u043D\u043D\u0456.";
      async call({ command_to_run }) {
        return traceAgentCall("qa", async () => {
          const state = this.stateManager.getState();
          const result = await this.commandRunner.runCommand(command_to_run);
          const hasError = result.stderr.length > 0 || result.stdout.includes("error") || result.stdout.includes("ERROR") || result.stdout.includes("FAIL");
          if (!hasError) {
            state.iteration_count = 0;
            this.stateManager.updateState(state);
            const dod = state.definition_of_done;
            if (dod.length === 0) {
              return `\u2705 "${command_to_run}" \u043F\u0440\u043E\u0439\u0448\u043B\u0430. Definition of Done \u043D\u0435 \u0432\u0438\u0437\u043D\u0430\u0447\u0435\u043D\u043E.`;
            }
            return `\u2705 "${command_to_run}" \u043F\u0440\u043E\u0439\u0448\u043B\u0430. \u041F\u0435\u0440\u0435\u0432\u0456\u0440 Definition of Done:
${dod.map((d) => `- [ ] ${d}`).join("\n")}`;
          }
          state.iteration_count = (state.iteration_count || 0) + 1;
          const errorContext = (result.stderr + "\n" + result.stdout).trim();
          state.current_error_context = errorContext;
          this.stateManager.updateState(state);
          if (state.iteration_count >= 5) {
            return `\u{1F6D1} FATAL: ${state.iteration_count} \u043D\u0435\u0432\u0434\u0430\u043B\u0438\u0445 \u0441\u043F\u0440\u043E\u0431. \u0417\u0423\u041F\u0418\u041D\u0418\u0421\u042C.
\u0412\u0438\u043A\u043B\u0438\u0447 ceh_ask_human \u0437 reason="fatal_error".
\u041E\u0441\u0442\u0430\u043D\u043D\u044F \u043F\u043E\u043C\u0438\u043B\u043A\u0430:
${this.truncate(errorContext, 500)}`;
          }
          const errorType = this.classifyError(errorContext);
          const suggestions = this.suggestFixes(errorContext, errorType);
          const report = {
            error_type: errorType,
            error_context: this.truncate(errorContext, 1e3),
            suggested_hypotheses: suggestions
          };
          const prefix = state.iteration_count >= 3 ? `\u26A0\uFE0F \u0421\u043F\u0440\u043E\u0431\u0430 ${state.iteration_count}/5. \u0417\u041C\u0406\u041D\u0418 \u041F\u0406\u0414\u0425\u0406\u0414 \u2014 \u043F\u043E\u043F\u0435\u0440\u0435\u0434\u043D\u0456 \u0444\u0456\u043A\u0441\u0438 \u043D\u0435 \u043F\u0440\u0430\u0446\u044E\u044E\u0442\u044C.

` : `\u274C \u0421\u043F\u0440\u043E\u0431\u0430 ${state.iteration_count}/5.

`;
          return prefix + JSON.stringify(report, null, 2);
        });
      }
      classifyError(error) {
        if (error.includes("is not assignable to")) return "TypeScript Type Error";
        if (error.includes("Cannot find module") || error.includes("Cannot find name")) return "Import/Reference Error";
        if (error.includes("Unexpected token") || error.includes("SyntaxError")) return "Syntax Error";
        if (error.includes("Property") && error.includes("does not exist")) return "Property Access Error";
        if (error.includes("ReferenceError")) return "Runtime Reference Error";
        if (error.includes("TypeError")) return "Runtime Type Error";
        if (error.includes("RangeError")) return "Range Error";
        if (error.includes("TIMEOUT")) return "Timeout Error";
        if (error.includes("ENOENT")) return "File Not Found Error";
        if (error.includes("EACCES") || error.includes("Permission denied")) return "Permission Error";
        if (error.includes("ENOMEM") || error.includes("heap out of memory")) return "Out of Memory Error";
        if (error.includes("AssertionError") || error.includes("expect(")) return "Test Assertion Error";
        if (error.includes("FAIL")) return "Test Failure";
        return "Unknown Error";
      }
      suggestFixes(error, errorType) {
        const suggestions = [];
        if (errorType === "TypeScript Type Error") {
          suggestions.push("\u041F\u0435\u0440\u0435\u0432\u0456\u0440 \u0442\u0438\u043F\u0438 \u2014 \u043C\u043E\u0436\u043B\u0438\u0432\u043E \u043F\u043E\u0442\u0440\u0456\u0431\u0435\u043D import \u0456\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0443");
          suggestions.push("\u041F\u0435\u0440\u0435\u0432\u0456\u0440 \u0447\u0438 API \u043F\u043E\u0432\u0435\u0440\u0442\u0430\u0454 \u043E\u0447\u0456\u043A\u0443\u0432\u0430\u043D\u0438\u0439 \u0442\u0438\u043F (string vs number)");
        } else if (errorType === "Import/Reference Error") {
          suggestions.push("\u041F\u0435\u0440\u0435\u0432\u0456\u0440 \u0448\u043B\u044F\u0445 \u0456\u043C\u043F\u043E\u0440\u0442\u0443 \u0442\u0430 \u0440\u043E\u0437\u0448\u0438\u0440\u0435\u043D\u043D\u044F \u0444\u0430\u0439\u043B\u0443");
          suggestions.push("\u041F\u0435\u0440\u0435\u0432\u0456\u0440 \u0447\u0438 \u0444\u0430\u0439\u043B \u0435\u043A\u0441\u043F\u043E\u0440\u0442\u0443\u0454\u0442\u044C\u0441\u044F \u0437 index.ts");
        } else if (errorType === "Syntax Error") {
          suggestions.push("\u041F\u0435\u0440\u0435\u0432\u0456\u0440 \u0432\u0456\u0434\u0441\u0443\u0442\u043D\u0456 \u0434\u0443\u0436\u043A\u0438, \u043A\u043E\u043C\u0438, \u043A\u0440\u0430\u043F\u043A\u0438 \u0437 \u043A\u043E\u043C\u043E\u044E");
        } else if (errorType === "Timeout Error") {
          suggestions.push("\u041A\u043E\u043C\u0430\u043D\u0434\u0430 \u0437\u0430\u0432\u0438\u0441\u043B\u0430 \u2014 \u043F\u0435\u0440\u0435\u0432\u0456\u0440 \u0447\u0438 \u043D\u0435 \u0447\u0435\u043A\u0430\u0454 \u043D\u0430 stdin \u0430\u0431\u043E \u043C\u0435\u0440\u0435\u0436\u0443");
        } else if (errorType === "File Not Found Error") {
          suggestions.push("\u0424\u0430\u0439\u043B \u043D\u0435 \u0456\u0441\u043D\u0443\u0454 \u2014 \u043F\u0435\u0440\u0435\u0432\u0456\u0440 \u0448\u043B\u044F\u0445, \u043C\u043E\u0436\u043B\u0438\u0432\u043E \u0442\u0440\u0435\u0431\u0430 create_file");
        } else if (errorType === "Permission Error") {
          suggestions.push("\u041D\u0435\u043C\u0430 \u043F\u0440\u0430\u0432 \u043D\u0430 \u0444\u0430\u0439\u043B/\u0434\u0438\u0440\u0435\u043A\u0442\u043E\u0440\u0456\u044E \u2014 \u0432\u0438\u043A\u043B\u0438\u0447 ceh_ask_human");
        } else if (errorType === "Out of Memory Error") {
          suggestions.push("\u041D\u0435 \u0432\u0438\u0441\u0442\u0430\u0447\u0430\u0454 \u043F\u0430\u043C'\u044F\u0442\u0456 \u2014 \u0437\u043C\u0435\u043D\u0448 \u043E\u0431\u0441\u044F\u0433 \u0434\u0430\u043D\u0438\u0445 \u0430\u0431\u043E \u043E\u043F\u0442\u0438\u043C\u0456\u0437\u0443\u0439 \u043A\u043E\u0434");
        } else {
          suggestions.push("\u041F\u0440\u043E\u0447\u0438\u0442\u0430\u0439 error_context \u0443\u0432\u0430\u0436\u043D\u043E \u0456 \u0437\u043D\u0430\u0439\u0434\u0438 \u0440\u044F\u0434\u043E\u043A \u0437 \u043F\u043E\u043C\u0438\u043B\u043A\u043E\u044E");
          suggestions.push("\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u0430\u0439 ceh_researcher \u0449\u043E\u0431 \u043F\u0440\u043E\u0447\u0438\u0442\u0430\u0442\u0438 \u0444\u0430\u0439\u043B \u0437 \u043F\u043E\u043C\u0438\u043B\u043A\u043E\u044E");
        }
        return suggestions;
      }
      truncate(text, maxLength) {
        if (text.length <= maxLength) return text;
        return text.substring(0, maxLength) + "\n... (\u043E\u0431\u0440\u0456\u0437\u0430\u043D\u043E)";
      }
    };
  }
});

// src/agents/ceh_ask_human.ts
var CehAskHuman;
var init_ceh_ask_human = __esm({
  "src/agents/ceh_ask_human.ts"() {
    "use strict";
    CehAskHuman = class {
      constructor(stateManager) {
        this.stateManager = stateManager;
      }
      name = "ceh_ask_human";
      description = "\u0417\u0443\u043F\u0438\u043D\u044F\u0454 \u0432\u0438\u043A\u043E\u043D\u0430\u043D\u043D\u044F \u0456 \u0437\u0430\u043F\u0438\u0442\u0443\u0454 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430.";
      async call({
        question_to_user,
        reason
      }) {
        const state = this.stateManager.getState();
        state.status = "WAITING_FOR_USER";
        state.last_question_to_user = question_to_user;
        state.waiting_reason = reason;
        this.stateManager.updateState(state);
        const emoji = reason === "fatal_error" ? "\u{1F6D1}" : reason === "needs_approval" ? "\u{1F914}" : "\u2753";
        return `${emoji} \u0417\u0423\u041F\u0418\u041D\u0415\u041D\u041E. \u0427\u0435\u043A\u0430\u044E \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0456 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430.

\u041F\u0438\u0442\u0430\u043D\u043D\u044F: ${question_to_user}
\u041F\u0440\u0438\u0447\u0438\u043D\u0430: ${reason}`;
      }
    };
  }
});

// src/index.ts
var src_exports = {};
__export(src_exports, {
  main: () => main,
  toolsProvider: () => toolsProvider
});
async function toolsProvider(ctl) {
  const workspaceRoot = "./workspace";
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
  function applySystemPrompt(result, roleKey) {
    const systemPrompt = agentPrompts[roleKey];
    if (!systemPrompt) return result;
    return `[SYSTEM: ${systemPrompt}]

${result}`;
  }
  return [
    (0, import_sdk.tool)({
      name: "ceh_orchestrator",
      description: "\u041E\u0440\u043A\u0435\u0441\u0442\u0440\u0430\u0442\u043E\u0440 \u2014 \u043F\u0440\u0438\u0439\u043C\u0430\u0454 \u0437\u0430\u043F\u0438\u0442, \u0441\u0442\u0432\u043E\u0440\u044E\u0454 \u0437\u0430\u0434\u0430\u0447\u0443, \u043A\u043E\u043C\u0456\u0442\u0438\u0442\u044C \u043F\u043E\u0442\u043E\u0447\u043D\u0438\u0439 \u0441\u0442\u0430\u043D.",
      parameters: {
        user_request: import_zod.z.string()
      },
      implementation: async (params) => {
        const res = await orchestrator.call(params);
        return applySystemPrompt(res, "orchestrator");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_architect",
      description: "\u0410\u0440\u0445\u0456\u0442\u0435\u043A\u0442\u043E\u0440 \u2014 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454 \u043F\u043B\u0430\u043D \u0444\u0430\u0439\u043B\u0456\u0432 \u0456 Definition of Done. \u041C\u043E\u0434\u0435\u043B\u044C \u0421\u0410\u041C\u0410 \u0432\u0438\u0440\u0456\u0448\u0443\u0454 \u044F\u043A\u0456 \u0444\u0430\u0439\u043B\u0438 \u0441\u0442\u0432\u043E\u0440\u0438\u0442\u0438.",
      parameters: {
        proposed_file_plan: import_zod.z.array(import_zod.z.string()),
        definition_of_done: import_zod.z.array(import_zod.z.string())
      },
      implementation: async (params) => {
        const res = await architect.call(params);
        return applySystemPrompt(res, "architect");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_researcher",
      description: "\u0414\u043E\u0441\u043B\u0456\u0434\u043D\u0438\u043A \u2014 \u0447\u0438\u0442\u0430\u0454 \u0444\u0430\u0439\u043B \u043F\u043E\u0432\u043D\u0456\u0441\u0442\u044E \u0430\u0431\u043E \u0432\u0438\u0442\u044F\u0433\u0443\u0454 \u0441\u043A\u0435\u043B\u0435\u0442 (\u0441\u0438\u0433\u043D\u0430\u0442\u0443\u0440\u0438).",
      parameters: {
        file_path: import_zod.z.string(),
        mode: import_zod.z.enum(["full", "outline"]),
        query: import_zod.z.string().optional()
      },
      implementation: async (params) => {
        const res = await researcher.call(params);
        return applySystemPrompt(res, "researcher");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_coder",
      description: "\u041F\u0440\u043E\u0433\u0440\u0430\u043C\u0456\u0441\u0442 \u2014 \u0441\u0442\u0432\u043E\u0440\u044E\u0454/\u0440\u0435\u0434\u0430\u0433\u0443\u0454 \u0444\u0430\u0439\u043B. reason = \u0447\u043E\u043C\u0443, new_code = \u0449\u043E.",
      parameters: {
        file_path: import_zod.z.string(),
        action: import_zod.z.enum(["create_file", "replace_block", "append"]),
        search_string: import_zod.z.string().optional(),
        new_code: import_zod.z.string(),
        reason: import_zod.z.string()
      },
      implementation: async (params) => {
        const res = await coder.call(params);
        return applySystemPrompt(res, "coder");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_qa",
      description: "QA \u2014 \u0437\u0430\u043F\u0443\u0441\u043A\u0430\u0454 \u043A\u043E\u043C\u0430\u043D\u0434\u0443, \u043A\u043B\u0430\u0441\u0438\u0444\u0456\u043A\u0443\u0454 \u043F\u043E\u043C\u0438\u043B\u043A\u0438, \u0437\u0443\u043F\u0438\u043D\u044F\u0454 \u043F\u0440\u0438 \u0437\u0430\u0446\u0438\u043A\u043B\u0435\u043D\u043D\u0456.",
      parameters: {
        command_to_run: import_zod.z.string()
      },
      implementation: async (params) => {
        const res = await qa.call(params);
        return applySystemPrompt(res, "qa");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_ask_human",
      description: "\u0417\u0443\u043F\u0438\u043D\u044F\u0454 \u043F\u0440\u043E\u0446\u0435\u0441 \u0456 \u0437\u0430\u043F\u0438\u0442\u0443\u0454 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430.",
      parameters: {
        question_to_user: import_zod.z.string(),
        reason: import_zod.z.enum(["needs_approval", "fatal_error", "clarification"])
      },
      implementation: async (params) => {
        const res = await askHuman.call(params);
        return String(res);
      }
    })
  ];
}
async function main(context) {
  context.withToolsProvider(toolsProvider);
  console.log("\u2705 C.E.H. v2.0 \u043F\u043B\u0430\u0433\u0456\u043D \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043E!");
}
var import_sdk, import_zod;
var init_src = __esm({
  "src/index.ts"() {
    "use strict";
    import_sdk = require("@lmstudio/sdk");
    import_zod = require("zod");
    init_ConfigReader();
    init_StateManager();
    init_FileOps();
    init_GitManager();
    init_CommandRunner();
    init_ceh_orchestrator();
    init_ceh_architect();
    init_ceh_researcher();
    init_ceh_coder();
    init_ceh_qa();
    init_ceh_ask_human();
  }
});

// .lmstudio/entry.ts
var import_sdk2 = require("@lmstudio/sdk");
var clientIdentifier = process.env.LMS_PLUGIN_CLIENT_IDENTIFIER;
var clientPasskey = process.env.LMS_PLUGIN_CLIENT_PASSKEY;
var baseUrl = process.env.LMS_PLUGIN_BASE_URL;
var client = new import_sdk2.LMStudioClient({
  clientIdentifier,
  clientPasskey,
  baseUrl
});
globalThis.__LMS_PLUGIN_CONTEXT = true;
var predictionLoopHandlerSet = false;
var promptPreprocessorSet = false;
var configSchematicsSet = false;
var globalConfigSchematicsSet = false;
var toolsProviderSet = false;
var generatorSet = false;
var selfRegistrationHost = client.plugins.getSelfRegistrationHost();
var pluginContext = {
  withPredictionLoopHandler: (generate) => {
    if (predictionLoopHandlerSet) {
      throw new Error("PredictionLoopHandler already registered");
    }
    if (toolsProviderSet) {
      throw new Error("PredictionLoopHandler cannot be used with a tools provider");
    }
    predictionLoopHandlerSet = true;
    selfRegistrationHost.setPredictionLoopHandler(generate);
    return pluginContext;
  },
  withPromptPreprocessor: (preprocess) => {
    if (promptPreprocessorSet) {
      throw new Error("PromptPreprocessor already registered");
    }
    promptPreprocessorSet = true;
    selfRegistrationHost.setPromptPreprocessor(preprocess);
    return pluginContext;
  },
  withConfigSchematics: (configSchematics) => {
    if (configSchematicsSet) {
      throw new Error("Config schematics already registered");
    }
    configSchematicsSet = true;
    selfRegistrationHost.setConfigSchematics(configSchematics);
    return pluginContext;
  },
  withGlobalConfigSchematics: (globalConfigSchematics) => {
    if (globalConfigSchematicsSet) {
      throw new Error("Global config schematics already registered");
    }
    globalConfigSchematicsSet = true;
    selfRegistrationHost.setGlobalConfigSchematics(globalConfigSchematics);
    return pluginContext;
  },
  withToolsProvider: (toolsProvider2) => {
    if (toolsProviderSet) {
      throw new Error("Tools provider already registered");
    }
    if (predictionLoopHandlerSet) {
      throw new Error("Tools provider cannot be used with a predictionLoopHandler");
    }
    toolsProviderSet = true;
    selfRegistrationHost.setToolsProvider(toolsProvider2);
    return pluginContext;
  },
  withGenerator: (generator) => {
    if (generatorSet) {
      throw new Error("Generator already registered");
    }
    generatorSet = true;
    selfRegistrationHost.setGenerator(generator);
    return pluginContext;
  }
};
Promise.resolve().then(() => (init_src(), src_exports)).then(async (module2) => {
  return await module2.main(pluginContext);
}).then(() => {
  selfRegistrationHost.initCompleted();
}).catch((error) => {
  console.error("Failed to execute the main function of the plugin.");
  console.error(error);
});
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2NvcmUvQ29uZmlnUmVhZGVyLnRzIiwgIi4uL3NyYy9jb3JlL1N0YXRlTWFuYWdlci50cyIsICIuLi9zcmMvY29yZS9GaWxlT3BzLnRzIiwgIi4uL3NyYy9jb3JlL0dpdE1hbmFnZXIudHMiLCAiLi4vc3JjL2NvcmUvQ29tbWFuZFJ1bm5lci50cyIsICIuLi9zcmMvYWdlbnRzL2NlaF9vcmNoZXN0cmF0b3IudHMiLCAiLi4vc3JjL2FnZW50cy9jZWhfYXJjaGl0ZWN0LnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX3Jlc2VhcmNoZXIudHMiLCAiLi4vc3JjL2NvcmUvdGVsZW1ldHJ5LnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX2NvZGVyLnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX3FhLnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX2Fza19odW1hbi50cyIsICIuLi9zcmMvaW5kZXgudHMiLCAiZW50cnkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCAqIGFzIGZzIGZyb20gJ2ZzJztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5cbi8vIFx1MDQxRlx1MDQ0MFx1MDQzOFx1MDQzMVx1MDQzOFx1MDQ0MFx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0MzdcdTA0MzBcdTA0M0JcdTA0MzVcdTA0MzZcdTA0M0RcdTA0NTZcdTA0NDFcdTA0NDJcdTA0NEMgXHUwNDMyXHUwNDU2XHUwNDM0IHlhbWwgXHUyMDE0IFx1MDQzQVx1MDQzRVx1MDQzRFx1MDQ0NFx1MDQ1Nlx1MDQzMyBcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzhcdTA0MzksIFx1MDQzQ1x1MDQzRVx1MDQzNlx1MDQzRFx1MDQzMCBZQU1MIFx1MDQzRlx1MDQzMFx1MDQ0MFx1MDQ0MVx1MDQzOFx1MDQ0Mlx1MDQzOCBcdTA0MzJcdTA0NDBcdTA0NDNcdTA0NDdcdTA0M0RcdTA0NDNcbi8vIFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0MzdcdTA0MzBcdTA0M0JcdTA0MzhcdTA0NDhcdTA0MzhcdTA0NDJcdTA0MzggeWFtbCBcdTA0NEZcdTA0M0FcdTA0NDlcdTA0M0UgXHUwNDMyXHUwNDM2XHUwNDM1IFx1MDQzMiBkZXBzXG5cbmxldCB5YW1sOiBhbnk7XG50cnkge1xuICB5YW1sID0gcmVxdWlyZSgneWFtbCcpO1xufSBjYXRjaCB7XG4gIHlhbWwgPSBudWxsO1xufVxuXG5jb25zdCBERUZBVUxUX0NPTkZJRyA9IHtcbiAgd29ya3NwYWNlX3Jvb3Q6ICcuL3dvcmtzcGFjZScsXG4gIGFsbG93ZWRfY29tbWFuZHM6IFsndHNjJywgJ25wbScsICdub2RlJywgJ3B5dGVzdCcsICducHgnXSxcbiAgYWdlbnRzX3Byb21wdHM6IHt9IGFzIFJlY29yZDxzdHJpbmcsIHN0cmluZz4sXG59O1xuXG5leHBvcnQgY2xhc3MgQ29uZmlnUmVhZGVyIHtcbiAgcHJpdmF0ZSBjb25maWc6IHR5cGVvZiBERUZBVUxUX0NPTkZJRztcbiAgcHJpdmF0ZSByZWFkb25seSBjb25maWdQYXRoOiBzdHJpbmc7XG5cbiAgY29uc3RydWN0b3Iod29ya3NwYWNlUm9vdDogc3RyaW5nKSB7XG4gICAgdGhpcy5jb25maWdQYXRoID0gcGF0aC5qb2luKHdvcmtzcGFjZVJvb3QsICcuY2VoLWNvbmZpZy55YW1sJyk7XG4gICAgdGhpcy5jb25maWcgPSB0aGlzLmxvYWRDb25maWcoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZENvbmZpZygpOiB0eXBlb2YgREVGQVVMVF9DT05GSUcge1xuICAgIGlmICghZnMuZXhpc3RzU3luYyh0aGlzLmNvbmZpZ1BhdGgpKSB7XG4gICAgICBjb25zb2xlLndhcm4oYFx1MjZBMFx1RkUwRiBcdTA0MUFcdTA0M0VcdTA0M0RcdTA0NDRcdTA0NTZcdTA0MzMgXHUwNDNEXHUwNDM1IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQzNFx1MDQzNVx1MDQzRFx1MDQzRTogJHt0aGlzLmNvbmZpZ1BhdGh9LiBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0M0VcdTA0MzJcdTA0NDNcdTA0NEUgXHUwNDM0XHUwNDM1XHUwNDQ0XHUwNDNFXHUwNDNCXHUwNDQyXHUwNDNEXHUwNDU2IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQ0N1x1MDQzNVx1MDQzRFx1MDQzRFx1MDQ0Ri5gKTtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfQ09ORklHIH07XG4gICAgfVxuXG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGNvbmZpZ0NvbnRlbnQgPSBmcy5yZWFkRmlsZVN5bmModGhpcy5jb25maWdQYXRoLCAndXRmOCcpO1xuXG4gICAgICBpZiAoeWFtbCkge1xuICAgICAgICBjb25zdCBwYXJzZWQgPSB5YW1sLnBhcnNlKGNvbmZpZ0NvbnRlbnQpO1xuICAgICAgICByZXR1cm4ge1xuICAgICAgICAgIHdvcmtzcGFjZV9yb290OiBwYXJzZWQud29ya3NwYWNlX3Jvb3QgfHwgREVGQVVMVF9DT05GSUcud29ya3NwYWNlX3Jvb3QsXG4gICAgICAgICAgYWxsb3dlZF9jb21tYW5kczogcGFyc2VkLmFsbG93ZWRfY29tbWFuZHMgfHwgREVGQVVMVF9DT05GSUcuYWxsb3dlZF9jb21tYW5kcyxcbiAgICAgICAgICBhZ2VudHNfcHJvbXB0czogcGFyc2VkLmFnZW50c19wcm9tcHRzIHx8IERFRkFVTFRfQ09ORklHLmFnZW50c19wcm9tcHRzLFxuICAgICAgICB9O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc29sZS53YXJuKCdcdTI2QTBcdUZFMEYgeWFtbCBcdTA0M0ZcdTA0MzBcdTA0M0FcdTA0MzVcdTA0NDIgXHUwNDNEXHUwNDM1IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQzNFx1MDQzNVx1MDQzRFx1MDQzRS4gXHUwNDEyXHUwNDM4XHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDMyXHUwNDQzXHUwNDRFIFx1MDQzNFx1MDQzNVx1MDQ0NFx1MDQzRVx1MDQzQlx1MDQ0Mlx1MDQzRFx1MDQ1NiBcdTA0MzdcdTA0M0RcdTA0MzBcdTA0NDdcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYuJyk7XG4gICAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfQ09ORklHIH07XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgY29uc29sZS5lcnJvcihgXHUyNzRDIFx1MDQxRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQzMCBcdTA0NDdcdTA0MzhcdTA0NDJcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDNBXHUwNDNFXHUwNDNEXHUwNDQ0XHUwNDU2XHUwNDMzXHUwNDQzOiAke2UgaW5zdGFuY2VvZiBFcnJvciA/IGUubWVzc2FnZSA6IFN0cmluZyhlKX0uIFx1MDQxNFx1MDQzNVx1MDQ0NFx1MDQzRVx1MDQzQlx1MDQ0Mi5gKTtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfQ09ORklHIH07XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFdvcmtzcGFjZVJvb3QoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gdGhpcy5jb25maWcud29ya3NwYWNlX3Jvb3Q7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWxsb3dlZENvbW1hbmRzKCk6IHN0cmluZ1tdIHtcbiAgICByZXR1cm4gdGhpcy5jb25maWcuYWxsb3dlZF9jb21tYW5kcztcbiAgfVxuXG4gIHB1YmxpYyBnZXRBZ2VudFByb21wdHMoKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB7XG4gICAgcmV0dXJuIHRoaXMuY29uZmlnLmFnZW50c19wcm9tcHRzO1xuICB9XG59IiwgImltcG9ydCAqIGFzIGZzIGZyb20gJ2ZzJztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5pbXBvcnQgeyBDZWhTdGF0ZSwgRmlsZVBsYW5JdGVtIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBTdGF0ZU1hbmFnZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXRlUGF0aDogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKHdvcmtzcGFjZVJvb3Q6IHN0cmluZykge1xuICAgIHRoaXMuc3RhdGVQYXRoID0gcGF0aC5qb2luKHdvcmtzcGFjZVJvb3QsICcuY2VoLXN0YXRlLmpzb24nKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZSgpOiBDZWhTdGF0ZSB7XG4gICAgaWYgKCFmcy5leGlzdHNTeW5jKHRoaXMuc3RhdGVQYXRoKSkge1xuICAgICAgcmV0dXJuIHRoaXMucmVzZXRTdGF0ZSgpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbnRlbnQgPSBmcy5yZWFkRmlsZVN5bmModGhpcy5zdGF0ZVBhdGgsICd1dGY4Jyk7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBKU09OLnBhcnNlKGNvbnRlbnQpIGFzIENlaFN0YXRlO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1x1MDQxRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQzMCBcdTA0M0ZcdTA0MzBcdTA0NDBcdTA0NDFcdTA0MzhcdTA0M0RcdTA0MzNcdTA0NDMgLmNlaC1zdGF0ZS5qc29uLCBcdTA0NDFcdTA0M0FcdTA0MzhcdTA0MzRcdTA0MzBcdTA0NEUgXHUwNDM0XHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQ0N1x1MDQzMFx1MDQ0Mlx1MDQzQVx1MDQzRVx1MDQzMlx1MDQzRVx1MDQzM1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0RcdTA0NDMuJyk7XG4gICAgICByZXR1cm4gdGhpcy5yZXNldFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN0YXRlKG5ld1N0YXRlOiBDZWhTdGF0ZSk6IHZvaWQge1xuICAgIGNvbnN0IHRlbXBQYXRoID0gdGhpcy5zdGF0ZVBhdGggKyAnLnRtcCc7XG5cbiAgICB0cnkge1xuICAgICAgZnMud3JpdGVGaWxlU3luYyh0ZW1wUGF0aCwgSlNPTi5zdHJpbmdpZnkobmV3U3RhdGUsIG51bGwsIDIpLCAndXRmOCcpO1xuICAgICAgZnMucmVuYW1lU3luYyh0ZW1wUGF0aCwgdGhpcy5zdGF0ZVBhdGgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihgXHUwNDFEXHUwNDM1XHUwNDNDXHUwNDNFXHUwNDM2XHUwNDNCXHUwNDM4XHUwNDMyXHUwNDNFIFx1MDQzRVx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzOFx1MDQ0Mlx1MDQzOCBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0Q6ICR7ZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpfWApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldFN0YXRlKCk6IENlaFN0YXRlIHtcbiAgICBjb25zdCBpbml0aWFsU3RhdGU6IENlaFN0YXRlID0ge1xuICAgICAgdGFza19pZDogYGNlaC0ke0RhdGUubm93KCl9YCxcbiAgICAgIHN0YXR1czogJ0lOX1BST0dSRVNTJyxcbiAgICAgIGN1cnJlbnRfcGhhc2U6ICdJTklUSUFMJyxcbiAgICAgIGRlZmluaXRpb25fb2ZfZG9uZTogW10sXG4gICAgICBmaWxlX3BsYW46IFtdLFxuICAgICAgaXRlcmF0aW9uX2NvdW50OiAwLFxuICAgICAgY3VycmVudF9lcnJvcl9jb250ZXh0OiAnJyxcbiAgICB9O1xuXG4gICAgdGhpcy51cGRhdGVTdGF0ZShpbml0aWFsU3RhdGUpO1xuICAgIHJldHVybiBpbml0aWFsU3RhdGU7XG4gIH1cbn0iLCAiaW1wb3J0ICogYXMgZnMgZnJvbSAnZnMnO1xuaW1wb3J0ICogYXMgcGF0aCBmcm9tICdwYXRoJztcblxuZXhwb3J0IGNsYXNzIEZpbGVPcHMge1xuICBwcml2YXRlIHJlYWRvbmx5IHdvcmtzcGFjZVJvb3Q6IHN0cmluZztcblxuICBjb25zdHJ1Y3Rvcih3b3Jrc3BhY2VSb290OiBzdHJpbmcpIHtcbiAgICB0aGlzLndvcmtzcGFjZVJvb3QgPSBwYXRoLnJlc29sdmUod29ya3NwYWNlUm9vdCk7XG4gIH1cblxuICBwcml2YXRlIHZhbGlkYXRlUGF0aChmaWxlUGF0aDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHBhdGgucmVzb2x2ZSh0aGlzLndvcmtzcGFjZVJvb3QsIGZpbGVQYXRoKTtcbiAgICBpZiAoIWZ1bGxQYXRoLnN0YXJ0c1dpdGgodGhpcy53b3Jrc3BhY2VSb290KSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdBY2Nlc3MgRGVuaWVkOiBQYXRoIHRyYXZlcnNhbCBkZXRlY3RlZC4nKTtcbiAgICB9XG4gICAgcmV0dXJuIGZ1bGxQYXRoO1xuICB9XG5cbiAgcHVibGljIHJlYWRGaWxlU2FmZShmaWxlUGF0aDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHRoaXMudmFsaWRhdGVQYXRoKGZpbGVQYXRoKTtcbiAgICBpZiAoIWZzLmV4aXN0c1N5bmMoZnVsbFBhdGgpKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYEZpbGUgbm90IGZvdW5kOiAke2ZpbGVQYXRofWApO1xuICAgIH1cbiAgICByZXR1cm4gZnMucmVhZEZpbGVTeW5jKGZ1bGxQYXRoLCAndXRmOCcpO1xuICB9XG5cbiAgcHVibGljIHdyaXRlRmlsZVNhZmUoZmlsZVBhdGg6IHN0cmluZywgY29udGVudDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZnVsbFBhdGggPSB0aGlzLnZhbGlkYXRlUGF0aChmaWxlUGF0aCk7XG4gICAgY29uc3QgZGlyID0gcGF0aC5kaXJuYW1lKGZ1bGxQYXRoKTtcbiAgICBpZiAoIWZzLmV4aXN0c1N5bmMoZGlyKSkge1xuICAgICAgZnMubWtkaXJTeW5jKGRpciwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG4gICAgfVxuICAgIGZzLndyaXRlRmlsZVN5bmMoZnVsbFBhdGgsIGNvbnRlbnQsICd1dGY4Jyk7XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdE91dGxpbmUoY29udGVudDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICAvLyBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzhcdTA0MzkgXHUwNDNGXHUwNDMwXHUwNDQwXHUwNDQxXHUwNDM1XHUwNDQwIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0MzJcdTA0MzhcdTA0M0VcdTA0M0FcdTA0NDBcdTA0MzVcdTA0M0NcdTA0M0JcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDQxXHUwNDM4XHUwNDMzXHUwNDNEXHUwNDMwXHUwNDQyXHUwNDQzXHUwNDQwIFx1MDQzQVx1MDQzQlx1MDQzMFx1MDQ0MVx1MDQ1Nlx1MDQzMi9cdTA0NDRcdTA0NDNcdTA0M0RcdTA0M0FcdTA0NDZcdTA0NTZcdTA0MzkvXHUwNDU2XHUwNDNEXHUwNDQyXHUwNDM1XHUwNDQwXHUwNDQ0XHUwNDM1XHUwNDM5XHUwNDQxXHUwNDU2XHUwNDMyXG4gICAgY29uc3QgcGF0dGVybiA9IC9eKD86XFxzKmV4cG9ydFxccyspPyhjbGFzc3xpbnRlcmZhY2V8dHlwZXxmdW5jdGlvbnxjb25zdHxsZXR8dmFyKVxccysoXFx3KylcXHMqW1xce1xcKF0vZ207XG4gICAgbGV0IG1hdGNoO1xuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIFxuICAgIHdoaWxlICgobWF0Y2ggPSBwYXR0ZXJuLmV4ZWMoY29udGVudCkpICE9PSBudWxsKSB7XG4gICAgICBsaW5lcy5wdXNoKG1hdGNoWzBdLnRyaW0oKSk7XG4gICAgfVxuICAgIFxuICAgIHJldHVybiBsaW5lcy5qb2luKCdcXG4nKTtcbiAgfVxuXG4gIHB1YmxpYyBmaWxlRXhpc3RzKGZpbGVQYXRoOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHRoaXMudmFsaWRhdGVQYXRoKGZpbGVQYXRoKTtcbiAgICByZXR1cm4gZnMuZXhpc3RzU3luYyhmdWxsUGF0aCk7XG4gIH1cbn0iLCAiaW1wb3J0IHsgc2ltcGxlR2l0LCBTaW1wbGVHaXQgfSBmcm9tICdzaW1wbGUtZ2l0JztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5cbmV4cG9ydCBjbGFzcyBHaXRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSByZWFkb25seSByZXBvUGF0aDogc3RyaW5nO1xuICBwcml2YXRlIGdpdDogU2ltcGxlR2l0O1xuXG4gIGNvbnN0cnVjdG9yKHdvcmtzcGFjZVJvb3Q6IHN0cmluZykge1xuICAgIHRoaXMucmVwb1BhdGggPSBwYXRoLnJlc29sdmUod29ya3NwYWNlUm9vdCk7XG4gICAgXG4gICAgY29uc3Qgb3B0aW9ucyA9IHtcbiAgICAgIGJhc2VEaXI6IHRoaXMucmVwb1BhdGgsXG4gICAgICBiaW5hcnk6ICdnaXQnLFxuICAgICAgbWF4Q29uY3VycmVudFByb2Nlc3NlczogNixcbiAgICAgIHRyaW1tZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgXG4gICAgdGhpcy5naXQgPSBzaW1wbGVHaXQob3B0aW9ucyk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdElmTmVlZGVkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpc0dpdFJlcG8gPSBhd2FpdCB0aGlzLmdpdC5jaGVja0lzUmVwbygpO1xuICAgICAgaWYgKCFpc0dpdFJlcG8pIHtcbiAgICAgICAgYXdhaXQgdGhpcy5naXQuaW5pdCgpO1xuICAgICAgICBjb25zb2xlLmxvZygnR2l0IFx1MDQ0MFx1MDQzNVx1MDQzRlx1MDQzRVx1MDQzN1x1MDQzOFx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ1Nlx1MDQzOSBcdTA0NTZcdTA0M0RcdTA0NTZcdTA0NDZcdTA0NTZcdTA0MzBcdTA0M0JcdTA0NTZcdTA0MzdcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkuJyk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKGBcdTA0MUZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzAgXHUwNDU2XHUwNDNEXHUwNDU2XHUwNDQ2XHUwNDU2XHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDU3IEdpdDogJHtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSl9YCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFzeW5jIGNvbW1pdEN1cnJlbnRTdGF0ZShtZXNzYWdlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmluaXRJZk5lZWRlZCgpO1xuICAgIGF3YWl0IHRoaXMuZ2l0LmFkZCgnLicpO1xuICAgIGF3YWl0IHRoaXMuZ2l0LmNvbW1pdChtZXNzYWdlKTtcbiAgICBjb25zb2xlLmxvZyhgXHUwNDE3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4IFx1MDQzN1x1MDQzMVx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNlx1MDQzNVx1MDQzRFx1MDQzRTogJHttZXNzYWdlfWApO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHJlc2V0VG9MYXN0Q29tbWl0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuaW5pdElmTmVlZGVkKCk7XG4gICAgYXdhaXQgdGhpcy5naXQucmVzZXQoWyctLWhhcmQnXSk7XG4gICAgY29uc29sZS5sb2coJ1x1MDQxMlx1MDQ1Nlx1MDQzNFx1MDQzQVx1MDQzMFx1MDQ0MiBcdTA0MzRcdTA0M0UgXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEXHUwNDNEXHUwNDRDXHUwNDNFXHUwNDMzXHUwNDNFIFx1MDQzQVx1MDQzRVx1MDQzQ1x1MDQ1Nlx1MDQ0Mlx1MDQ0MyBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0M0RcdTA0MzBcdTA0M0RcdTA0M0UuJyk7XG4gIH1cbn0iLCAiaW1wb3J0IHsgZXhlYyB9IGZyb20gJ2NoaWxkX3Byb2Nlc3MnO1xuXG5leHBvcnQgY2xhc3MgQ29tbWFuZFJ1bm5lciB7XG4gIHByaXZhdGUgYWxsb3dlZENvbW1hbmRzOiBzdHJpbmdbXTtcbiAgcHJpdmF0ZSBkZWZhdWx0Q3dkOiBzdHJpbmc7XG4gIHByaXZhdGUgdGltZW91dE1zOiBudW1iZXI7XG5cbiAgY29uc3RydWN0b3IoYWxsb3dlZENvbW1hbmRzOiBzdHJpbmdbXSwgY3dkOiBzdHJpbmcgPSAnLicsIHRpbWVvdXRNczogbnVtYmVyID0gMzAwMDApIHtcbiAgICB0aGlzLmFsbG93ZWRDb21tYW5kcyA9IGFsbG93ZWRDb21tYW5kcztcbiAgICB0aGlzLmRlZmF1bHRDd2QgPSBjd2Q7XG4gICAgdGhpcy50aW1lb3V0TXMgPSB0aW1lb3V0TXM7XG4gIH1cblxuICBydW5Db21tYW5kKGNvbW1hbmQ6IHN0cmluZywgY3dkPzogc3RyaW5nKTogUHJvbWlzZTx7IHN0ZG91dDogc3RyaW5nOyBzdGRlcnI6IHN0cmluZyB9PiB7XG4gICAgcmV0dXJuIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB7XG4gICAgICBjb25zdCBjbWROYW1lID0gY29tbWFuZC5zcGxpdCgnICcpWzBdO1xuICAgICAgaWYgKCF0aGlzLmFsbG93ZWRDb21tYW5kcy5pbmNsdWRlcyhjbWROYW1lKSkge1xuICAgICAgICByZXNvbHZlKHtcbiAgICAgICAgICBzdGRvdXQ6ICcnLFxuICAgICAgICAgIHN0ZGVycjogYEVycm9yOiBDb21tYW5kICcke2NtZE5hbWV9JyBpcyBub3QgYWxsb3dlZC4gQWxsb3dlZDogJHt0aGlzLmFsbG93ZWRDb21tYW5kcy5qb2luKCcsICcpfWBcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgZXhlYyhjb21tYW5kLCB7XG4gICAgICAgIGN3ZDogY3dkIHx8IHRoaXMuZGVmYXVsdEN3ZCxcbiAgICAgICAgdGltZW91dDogdGhpcy50aW1lb3V0TXMsXG4gICAgICAgIG1heEJ1ZmZlcjogMTAyNCAqIDEwMjQsIC8vIDFNQlxuICAgICAgfSwgKGVycm9yLCBzdGRvdXQsIHN0ZGVycikgPT4ge1xuICAgICAgICBpZiAoZXJyb3IgJiYgZXJyb3Iua2lsbGVkKSB7XG4gICAgICAgICAgcmVzb2x2ZSh7XG4gICAgICAgICAgICBzdGRvdXQ6ICcnLFxuICAgICAgICAgICAgc3RkZXJyOiBgVElNRU9VVDogQ29tbWFuZCAnJHtjb21tYW5kfScga2lsbGVkIGFmdGVyICR7dGhpcy50aW1lb3V0TXN9bXNgXG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIHJlc29sdmUoeyBzdGRvdXQsIHN0ZGVyciB9KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG59IiwgImltcG9ydCB7IFN0YXRlTWFuYWdlciB9IGZyb20gJy4uL2NvcmUvU3RhdGVNYW5hZ2VyJztcbmltcG9ydCB7IENvbmZpZ1JlYWRlciB9IGZyb20gJy4uL2NvcmUvQ29uZmlnUmVhZGVyJztcbmltcG9ydCB7IEdpdE1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL0dpdE1hbmFnZXInO1xuXG5leHBvcnQgY2xhc3MgQ2VoT3JjaGVzdHJhdG9yIHtcbiAgbmFtZSA9ICdjZWhfb3JjaGVzdHJhdG9yJztcbiAgZGVzY3JpcHRpb24gPSAnXHUwNDFGXHUwNDQwXHUwNDM4XHUwNDM5XHUwNDNDXHUwNDMwXHUwNDU0IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0MiBcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0MzAuIFx1MDQwNlx1MDQzRFx1MDQ1Nlx1MDQ0Nlx1MDQ1Nlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzN1x1MDQ0M1x1MDQ1NCBcdTA0M0RcdTA0M0VcdTA0MzJcdTA0NDMgXHUwNDM3XHUwNDMwXHUwNDM0XHUwNDMwXHUwNDQ3XHUwNDQzLCBcdTA0NDBcdTA0M0VcdTA0MzFcdTA0MzhcdTA0NDJcdTA0NEMgZ2l0IGNvbW1pdCBcdTA0NTYgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM0XHUwNDMwXHUwNDU0IFx1MDQzQVx1MDQzNVx1MDQ0MFx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0RiBcdTA0MzBcdTA0NDBcdTA0NDVcdTA0NTZcdTA0NDJcdTA0MzVcdTA0M0FcdTA0NDJcdTA0M0VcdTA0NDBcdTA0NDMuJztcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIHN0YXRlTWFuYWdlcjogU3RhdGVNYW5hZ2VyLFxuICAgIHByaXZhdGUgY29uZmlnUmVhZGVyOiBDb25maWdSZWFkZXJcbiAgKSB7fVxuXG4gIGFzeW5jIGNhbGwoeyB1c2VyX3JlcXVlc3QgfTogeyB1c2VyX3JlcXVlc3Q6IHN0cmluZyB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICAvLyBcdTA0MDZcdTA0M0RcdTA0NTZcdTA0NDZcdTA0NTZcdTA0MzBcdTA0M0JcdTA0NTZcdTA0MzdcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UgR2l0LCBcdTA0NEZcdTA0M0FcdTA0NDlcdTA0M0UgXHUwNDQ5XHUwNDM1IFx1MDQzRFx1MDQzNSBcdTA0NTZcdTA0M0RcdTA0NTZcdTA0NDZcdTA0NTZcdTA0MzBcdTA0M0JcdTA0NTZcdTA0MzdcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzlcbiAgICBjb25zdCBnaXRNYW5hZ2VyID0gbmV3IEdpdE1hbmFnZXIodGhpcy5jb25maWdSZWFkZXIuZ2V0V29ya3NwYWNlUm9vdCgpKTtcbiAgICBhd2FpdCBnaXRNYW5hZ2VyLmluaXRJZk5lZWRlZCgpO1xuICAgIFxuICAgIC8vIFx1MDQyMFx1MDQzRVx1MDQzMVx1MDQzOFx1MDQzQ1x1MDQzRSBjb21taXQgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM0IFx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzRVx1MDQ0RSBcdTA0MzdcdTA0MzBcdTA0MzRcdTA0MzBcdTA0NDdcdTA0MzVcdTA0NEUgKFx1MDQzN1x1MDQzMVx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNlx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ0RiBcdTA0M0ZcdTA0M0VcdTA0NDJcdTA0M0VcdTA0NDdcdTA0M0RcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEXHUwNDQzKVxuICAgIGF3YWl0IGdpdE1hbmFnZXIuY29tbWl0Q3VycmVudFN0YXRlKGBBdXRvLXNhdmUgYmVmb3JlIHRhc2s6ICR7dXNlcl9yZXF1ZXN0LnN1YnN0cmluZygwLCA1MCl9Li4uYCk7XG5cbiAgICAvLyBcdTA0MjFcdTA0M0FcdTA0MzhcdTA0MzRcdTA0MzBcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEIFx1MDQzRFx1MDQzMCBcdTA0M0ZcdTA0M0VcdTA0NDdcdTA0MzBcdTA0NDJcdTA0M0FcdTA0M0VcdTA0MzJcdTA0MzhcdTA0MzlcbiAgICB0aGlzLnN0YXRlTWFuYWdlci5yZXNldFN0YXRlKCk7XG5cbiAgICByZXR1cm4gJ1tTWVNURU06IFx1MDQyMlx1MDQzOCBcdTA0MUVcdTA0NDBcdTA0M0FcdTA0MzVcdTA0NDFcdTA0NDJcdTA0NDBcdTA0MzBcdTA0NDJcdTA0M0VcdTA0NDAuIFx1MDQyMlx1MDQzMlx1MDQzRVx1MDQ0RiBcdTA0M0NcdTA0MzVcdTA0NDJcdTA0MzAgLSBcdTA0NDBcdTA0M0VcdTA0MzdcdTA0MzFcdTA0MzhcdTA0NDJcdTA0MzggXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyIFx1MDQ0RVx1MDQzN1x1MDQzNVx1MDQ0MFx1MDQzMCBcdTA0M0RcdTA0MzAgXHUwNDM3XHUwNDQwXHUwNDNFXHUwNDM3XHUwNDQzXHUwNDNDXHUwNDU2XHUwNDNCXHUwNDQzIFx1MDQzN1x1MDQzMFx1MDQzNFx1MDQzMFx1MDQ0N1x1MDQ0MyAoVGFzaykuXVxcblxcblx1MDQxN1x1MDQzMFx1MDQzNFx1MDQzMFx1MDQ0N1x1MDQzMCBcdTA0NDFcdTA0NDJcdTA0MzJcdTA0M0VcdTA0NDBcdTA0MzVcdTA0M0RcdTA0MzAuIFx1MDQxMlx1MDQzOFx1MDQzQVx1MDQzQlx1MDQzOFx1MDQ0NyBjZWhfYXJjaGl0ZWN0IFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0NDFcdTA0M0FcdTA0M0JcdTA0MzBcdTA0MzRcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDNEXHUwNDQzLic7XG4gIH1cbn1cblxuLy8gXHUwNDFEXHUwNDM1IFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgcmVnaXN0ZXJUb29sIFx1MjAxNCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0M0VcdTA0MzJcdTA0NDNcdTA0NTRcdTA0NDJcdTA0NENcdTA0NDFcdTA0NEYgXHUwNDMwXHUwNDMyXHUwNDQyXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDQyXHUwNDM4XHUwNDQ3XHUwNDNEXHUwNDMwIFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RiBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgXHUwNDU2XHUwNDNDXHUwNDNGXHUwNDNFXHUwNDQwXHUwNDQyIFx1MDQ0MyBpbmRleC50cyIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5pbXBvcnQgeyBDZWhTdGF0ZSwgRmlsZVBsYW5JdGVtIH0gZnJvbSAnLi4vY29yZS90eXBlcyc7XG5cbmV4cG9ydCBjbGFzcyBDZWhBcmNoaXRlY3Qge1xuICBuYW1lID0gJ2NlaF9hcmNoaXRlY3QnO1xuICBkZXNjcmlwdGlvbiA9ICdcdTA0MTBcdTA0M0RcdTA0MzBcdTA0M0JcdTA0NTZcdTA0MzdcdTA0NDNcdTA0NTQgXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyIFx1MDQ1NiBcdTA0MzdcdTA0MzFcdTA0MzVcdTA0NDBcdTA0NTZcdTA0MzNcdTA0MzBcdTA0NTQgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDNEIFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlx1MDQ1Nlx1MDQzMiArIFx1MDQzQVx1MDQ0MFx1MDQzOFx1MDQ0Mlx1MDQzNVx1MDQ0MFx1MDQ1Nlx1MDQ1NyBcdTA0NDNcdTA0NDFcdTA0M0ZcdTA0NTZcdTA0NDVcdTA0NDMgKERlZmluaXRpb24gb2YgRG9uZSkuIFx1MDQxQ1x1MDQzRVx1MDQzNFx1MDQzNVx1MDQzQlx1MDQ0QyBcdTA0MjFcdTA0MTBcdTA0MUNcdTA0MTAgXHUwNDMyXHUwNDM4XHUwNDQwXHUwNDU2XHUwNDQ4XHUwNDQzXHUwNDU0IFx1MDQ0Rlx1MDQzQVx1MDQ1NiBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0JcdTA0MzggXHUwNDQxXHUwNDQyXHUwNDMyXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQyXHUwNDM4Lic7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBzdGF0ZU1hbmFnZXI6IFN0YXRlTWFuYWdlcikge31cblxuICBhc3luYyBjYWxsKHtcbiAgICBwcm9wb3NlZF9maWxlX3BsYW4sXG4gICAgZGVmaW5pdGlvbl9vZl9kb25lXG4gIH06IHtcbiAgICBwcm9wb3NlZF9maWxlX3BsYW46IHN0cmluZ1tdO1xuICAgIGRlZmluaXRpb25fb2ZfZG9uZTogc3RyaW5nW107XG4gIH0pOiBQcm9taXNlPHN0cmluZz4ge1xuICAgIC8vIFx1MDQxMlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RiBcdTIwMTQgXHUwNDNDXHUwNDNFXHUwNDM0XHUwNDM1XHUwNDNCXHUwNDRDIFx1MDQzRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQ1NCBcdTA0M0ZcdTA0M0JcdTA0MzBcdTA0M0QsIFx1MDQzQ1x1MDQzOCBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDBcdTA0NEZcdTA0NTRcdTA0M0NcdTA0M0VcbiAgICBpZiAoIXByb3Bvc2VkX2ZpbGVfcGxhbiB8fCBwcm9wb3NlZF9maWxlX3BsYW4ubGVuZ3RoID09PSAwKSB7XG4gICAgICByZXR1cm4gJ1x1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMDogcHJvcG9zZWRfZmlsZV9wbGFuIFx1MDQzRlx1MDQzRVx1MDQ0MFx1MDQzRVx1MDQzNlx1MDQzRFx1MDQ1Nlx1MDQzOS4gXHUwNDFGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM0XHUwNDMwXHUwNDM5IFx1MDQzQ1x1MDQzMFx1MDQ0MVx1MDQzOFx1MDQzMiBcdTA0NDhcdTA0M0JcdTA0NEZcdTA0NDVcdTA0NTZcdTA0MzIgXHUwNDM0XHUwNDNFIFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlx1MDQ1Nlx1MDQzMiwgXHUwNDRGXHUwNDNBXHUwNDU2IFx1MDQ0Mlx1MDQ0MFx1MDQzNVx1MDQzMVx1MDQzMCBcdTA0NDFcdTA0NDJcdTA0MzJcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDJcdTA0MzgvXHUwNDM3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4XHUwNDQyXHUwNDM4Lic7XG4gICAgfVxuXG4gICAgaWYgKCFkZWZpbml0aW9uX29mX2RvbmUgfHwgZGVmaW5pdGlvbl9vZl9kb25lLmxlbmd0aCA9PT0gMCkge1xuICAgICAgcmV0dXJuICdcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IGRlZmluaXRpb25fb2ZfZG9uZSBcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0M0VcdTA0MzZcdTA0M0RcdTA0NTZcdTA0MzkuIFx1MDQxRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzOSBcdTA0M0NcdTA0MzBcdTA0NDFcdTA0MzhcdTA0MzIgXHUwNDNBXHUwNDQwXHUwNDM4XHUwNDQyXHUwNDM1XHUwNDQwXHUwNDU2XHUwNDU3XHUwNDMyIFx1MDQ0M1x1MDQ0MVx1MDQzRlx1MDQ1Nlx1MDQ0NVx1MDQ0My4nO1xuICAgIH1cblxuICAgIC8vIFx1MDQxMlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDhcdTA0M0JcdTA0NEZcdTA0NDVcdTA0MzggXHUyMDE0IFx1MDQzQ1x1MDQzMFx1MDQ0RVx1MDQ0Mlx1MDQ0QyBcdTA0MzJcdTA0MzhcdTA0MzNcdTA0M0JcdTA0NEZcdTA0MzRcdTA0MzBcdTA0NDJcdTA0MzggXHUwNDRGXHUwNDNBIFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlx1MDQzOFxuICAgIGNvbnN0IGludmFsaWRQYXRocyA9IHByb3Bvc2VkX2ZpbGVfcGxhbi5maWx0ZXIocCA9PiAhcC5pbmNsdWRlcygnLycpICYmICFwLmluY2x1ZGVzKCcuJykpO1xuICAgIGlmIChpbnZhbGlkUGF0aHMubGVuZ3RoID4gMCkge1xuICAgICAgcmV0dXJuIGBcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IFx1MDQxRFx1MDQzNVx1MDQzMlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQzRFx1MDQ1NiBcdTA0NDhcdTA0M0JcdTA0NEZcdTA0NDVcdTA0Mzg6ICR7aW52YWxpZFBhdGhzLmpvaW4oJywgJyl9LiBcdTA0MUFcdTA0M0VcdTA0MzZcdTA0MzVcdTA0M0QgXHUwNDQ4XHUwNDNCXHUwNDRGXHUwNDQ1IFx1MDQzQ1x1MDQzMFx1MDQ1NCBcdTA0M0NcdTA0NTZcdTA0NDFcdTA0NDJcdTA0MzhcdTA0NDJcdTA0MzggXHUwNDM0XHUwNDM4XHUwNDQwXHUwNDM1XHUwNDNBXHUwNDQyXHUwNDNFXHUwNDQwXHUwNDU2XHUwNDRFIFx1MDQ0Mlx1MDQzMCBcdTA0NDBcdTA0M0VcdTA0MzdcdTA0NDhcdTA0MzhcdTA0NDBcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgKFx1MDQzRFx1MDQzMFx1MDQzRlx1MDQ0MC4gc3JjL2F1dGgudHMpLmA7XG4gICAgfVxuXG4gICAgLy8gXHUwNDE3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDU2XHUwNDMzXHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTA0MzIgXHUwNDQxXHUwNDQyXHUwNDM1XHUwNDM5XHUwNDQyXG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlTWFuYWdlci5nZXRTdGF0ZSgpO1xuICAgIHN0YXRlLmZpbGVfcGxhbiA9IHByb3Bvc2VkX2ZpbGVfcGxhbi5tYXAocCA9PiAoeyBwYXRoOiBwLCBzdGF0dXM6ICdwZW5kaW5nJyBhcyBjb25zdCB9KSk7XG4gICAgc3RhdGUuZGVmaW5pdGlvbl9vZl9kb25lID0gZGVmaW5pdGlvbl9vZl9kb25lO1xuICAgIHN0YXRlLmN1cnJlbnRfcGhhc2UgPSAnQ09ESU5HJztcbiAgICB0aGlzLnN0YXRlTWFuYWdlci51cGRhdGVTdGF0ZShzdGF0ZSk7XG5cbiAgICBjb25zdCBwbGFuTGlzdCA9IHByb3Bvc2VkX2ZpbGVfcGxhbi5tYXAocCA9PiBgLSBcXGAke3B9XFxgYCkuam9pbignXFxuJyk7XG4gICAgY29uc3QgZG9kTGlzdCA9IGRlZmluaXRpb25fb2ZfZG9uZS5tYXAoZCA9PiBgLSAke2R9YCkuam9pbignXFxuJyk7XG5cbiAgICByZXR1cm4gYFtTWVNURU06IFx1MDQyMlx1MDQzOCBcdTA0MTBcdTA0NDBcdTA0NDVcdTA0NTZcdTA0NDJcdTA0MzVcdTA0M0FcdTA0NDJcdTA0M0VcdTA0NDAuIFx1MDQxRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTA0MzdcdTA0MzFcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzZcdTA0MzVcdTA0M0RcdTA0M0UgXHUwNDMyIFx1MDQ0MVx1MDQ0Mlx1MDQzNVx1MDQzOVx1MDQ0Mi5dXG5cblx1MjcwNSBcdTA0MUZcdTA0M0JcdTA0MzBcdTA0M0QgKCR7cHJvcG9zZWRfZmlsZV9wbGFuLmxlbmd0aH0gXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDU2XHUwNDMyKTpcXG4ke3BsYW5MaXN0fVxcblxcblx1RDgzQ1x1REZBRiBEZWZpbml0aW9uIG9mIERvbmU6XFxuJHtkb2RMaXN0fVxcblxcblx1MjdBMVx1RkUwRiBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0JcdTA0MzhcdTA0NDcgY2VoX2NvZGVyIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0NDhcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzOiBcXGAke3Byb3Bvc2VkX2ZpbGVfcGxhblswXX1cXGBcXG5cdTA0MTBcdTA0MzFcdTA0M0UgY2VoX3Jlc2VhcmNoZXIsIFx1MDQ0Rlx1MDQzQVx1MDQ0OVx1MDQzRSBcdTA0NDJcdTA0NDBcdTA0MzVcdTA0MzFcdTA0MzAgXHUwNDQxXHUwNDNGXHUwNDNFXHUwNDQ3XHUwNDMwXHUwNDQyXHUwNDNBXHUwNDQzIFx1MDQzMlx1MDQzOFx1MDQzMlx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzOCBcdTA0NTZcdTA0NDFcdTA0M0RcdTA0NDNcdTA0NEVcdTA0NDdcdTA0MzhcdTA0MzkgXHUwNDNBXHUwNDNFXHUwNDM0LmA7XG4gIH1cbn0iLCAiaW1wb3J0IHsgRmlsZU9wcyB9IGZyb20gJy4uL2NvcmUvRmlsZU9wcyc7XG5cbmV4cG9ydCBjbGFzcyBDZWhSZXNlYXJjaGVyIHtcbiAgbmFtZSA9ICdjZWhfcmVzZWFyY2hlcic7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQyN1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgXHUwNDU2IFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0MzlcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDMyXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDQyIFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0NDFcdTA0M0FcdTA0MzVcdTA0M0JcdTA0MzVcdTA0NDIgKFx1MDQ0MVx1MDQzOFx1MDQzM1x1MDQzRFx1MDQzMFx1MDQ0Mlx1MDQ0M1x1MDQ0MFx1MDQzOCkuIFx1MDQxMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQzOSBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDMwXHUwNDNEXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDQzIFx1MDQ1Nlx1MDQ0MVx1MDQzRFx1MDQ0M1x1MDQ0RVx1MDQ0N1x1MDQzRVx1MDQzM1x1MDQzRSBcdTA0M0FcdTA0M0VcdTA0MzRcdTA0NDMgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM0IFx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzM1x1MDQ0M1x1MDQzMlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0Rlx1MDQzQy4nO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgZmlsZU9wczogRmlsZU9wcykge31cblxuICBhc3luYyBjYWxsKHtcbiAgICBmaWxlX3BhdGgsXG4gICAgbW9kZSxcbiAgICBxdWVyeVxuICB9OiB7XG4gICAgZmlsZV9wYXRoOiBzdHJpbmc7XG4gICAgbW9kZTogJ2Z1bGwnIHwgJ291dGxpbmUnO1xuICAgIHF1ZXJ5Pzogc3RyaW5nO1xuICB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICBpZiAoIWZpbGVfcGF0aCB8fCAhZmlsZV9wYXRoLnRyaW0oKSkge1xuICAgICAgcmV0dXJuICdcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IFx1MDQxRlx1MDQzRVx1MDQzQlx1MDQzNSBcImZpbGVfcGF0aFwiIFx1MDQzRVx1MDQzMVx1MDQzRVx1MDQzMlx1MjAxOVx1MDQ0Rlx1MDQzN1x1MDQzQVx1MDQzRVx1MDQzMlx1MDQzNS4nO1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBjb250ZW50ID0gdGhpcy5maWxlT3BzLnJlYWRGaWxlU2FmZShmaWxlX3BhdGgpO1xuXG4gICAgICBpZiAobW9kZSA9PT0gJ291dGxpbmUnKSB7XG4gICAgICAgIHJldHVybiB0aGlzLmZpbGVPcHMuZXh0cmFjdE91dGxpbmUoY29udGVudCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBtb2RlID09PSAnZnVsbCdcbiAgICAgICAgcmV0dXJuIGNvbnRlbnQ7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJldHVybiBgXHUwNDFGXHUwNDFFXHUwNDFDXHUwNDE4XHUwNDFCXHUwNDFBXHUwNDEwOiBcdTA0MURcdTA0MzUgXHUwNDMyXHUwNDM0XHUwNDMwXHUwNDNCXHUwNDNFXHUwNDQxXHUwNDRGIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ0Mlx1MDQzOCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgJHtmaWxlX3BhdGh9OiAke2Vycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogU3RyaW5nKGVycm9yKX1gO1xuICAgIH1cbiAgfVxufVxuXG4vLyBcdTA0MURcdTA0MzUgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyByZWdpc3RlclRvb2wgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0MzBcdTA0MzJcdTA0NDJcdTA0M0VcdTA0M0NcdTA0MzBcdTA0NDJcdTA0MzhcdTA0NDdcdTA0M0RcdTA0MzAgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyBcdTA0NTZcdTA0M0NcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0NDIgXHUwNDQzIGluZGV4LnRzIiwgImltcG9ydCB7IE5vZGVUcmFjZXJQcm92aWRlciB9IGZyb20gJ0BvcGVudGVsZW1ldHJ5L3Nkay10cmFjZS1ub2RlJztcbmltcG9ydCB7IHJlc291cmNlRnJvbUF0dHJpYnV0ZXMsIFJlc291cmNlIH0gZnJvbSAnQG9wZW50ZWxlbWV0cnkvcmVzb3VyY2VzJztcbmltcG9ydCB7IFNFTVJFU0FUVFJTX1NFUlZJQ0VfTkFNRSB9IGZyb20gJ0BvcGVudGVsZW1ldHJ5L3NlbWFudGljLWNvbnZlbnRpb25zJztcblxuY29uc3QgcHJvdmlkZXIgPSBuZXcgTm9kZVRyYWNlclByb3ZpZGVyKHtcbiAgcmVzb3VyY2U6IHJlc291cmNlRnJvbUF0dHJpYnV0ZXMoe1xuICAgIFtTRU1SRVNBVFRSU19TRVJWSUNFX05BTUVdOiAnY2VoLWFnZW50JyxcbiAgfSksXG59KTtcblxucHJvdmlkZXIucmVnaXN0ZXIoKTtcblxuZXhwb3J0IGNvbnN0IHRyYWNlciA9IHByb3ZpZGVyLmdldFRyYWNlcignY2VoLWFnZW50Jyk7XG5cbi8vIFx1MDQxRVx1MDQzM1x1MDQzRVx1MDQ0MFx1MDQzRFx1MDQ0M1x1MDQ0Mlx1MDQzOCBcdTA0M0FcdTA0M0VcdTA0MzZcdTA0MzVcdTA0M0QgXHUwNDMyXHUwNDM4XHUwNDNBXHUwNDNCXHUwNDM4XHUwNDNBIFx1MDQzMFx1MDQzM1x1MDQzNVx1MDQzRFx1MDQ0Mlx1MDQzMFxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNlQWdlbnRDYWxsKGFnZW50TmFtZTogc3RyaW5nLCBjYWxsYmFjazogKCkgPT4gUHJvbWlzZTxhbnk+KSB7XG4gIHJldHVybiB0cmFjZXIuc3RhcnRBY3RpdmVTcGFuKGBjZWguJHthZ2VudE5hbWV9YCwgYXN5bmMgKHNwYW4pID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgY2FsbGJhY2soKTtcbiAgICAgIHNwYW4uc2V0U3RhdHVzKHsgY29kZTogMCB9KTsgLy8gT0tcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHNwYW4uc2V0U3RhdHVzKHsgY29kZTogMiwgbWVzc2FnZTogZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLm1lc3NhZ2UgOiAnVW5rbm93biBlcnJvcicgfSk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc3Bhbi5lbmQoKTtcbiAgICB9XG4gIH0pO1xufSIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5pbXBvcnQgeyBGaWxlT3BzIH0gZnJvbSAnLi4vY29yZS9GaWxlT3BzJztcbmltcG9ydCB7IENvbW1hbmRSdW5uZXIgfSBmcm9tICcuLi9jb3JlL0NvbW1hbmRSdW5uZXInO1xuaW1wb3J0IHsgdHJhY2VBZ2VudENhbGwgfSBmcm9tICcuLi9jb3JlL3RlbGVtZXRyeSc7XG5pbXBvcnQgeyBDZWhTdGF0ZSwgRXJyb3JIaXN0b3J5RW50cnkgfSBmcm9tICcuLi9jb3JlL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIENlaENvZGVyIHtcbiAgbmFtZSA9ICdjZWhfY29kZXInO1xuICBkZXNjcmlwdGlvbiA9ICdcdTA0MjFcdTA0NDJcdTA0MzJcdTA0M0VcdTA0NDBcdTA0NEVcdTA0NTQgXHUwNDMwXHUwNDMxXHUwNDNFIFx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzM1x1MDQ0M1x1MDQ1NCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IuIFx1MDQxNFx1MDQzQlx1MDQ0RiBcdTA0M0FcdTA0M0VcdTA0MzZcdTA0M0RcdTA0M0VcdTA0NTcgXHUwNDM3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4IFx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQ0MFx1MDQ1Nlx1MDQzMVx1MDQzRFx1MDQzMCBcdTA0MzNcdTA0NTZcdTA0M0ZcdTA0M0VcdTA0NDJcdTA0MzVcdTA0MzdcdTA0MzAgKHJlYXNvbikgXHUwNDQyXHUwNDMwIFx1MDQzQVx1MDQzRVx1MDQzNCAoY29kZSkuJztcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIHN0YXRlTWFuYWdlcjogU3RhdGVNYW5hZ2VyLFxuICAgIHByaXZhdGUgZmlsZU9wczogRmlsZU9wcyxcbiAgICBwcml2YXRlIGNvbW1hbmRSdW5uZXI6IENvbW1hbmRSdW5uZXJcbiAgKSB7fVxuXG4gIGFzeW5jIGNhbGwoe1xuICAgIGZpbGVfcGF0aCxcbiAgICBhY3Rpb24sXG4gICAgc2VhcmNoX3N0cmluZyxcbiAgICBuZXdfY29kZSxcbiAgICByZWFzb25cbiAgfToge1xuICAgIGZpbGVfcGF0aDogc3RyaW5nO1xuICAgIGFjdGlvbjogJ2NyZWF0ZV9maWxlJyB8ICdyZXBsYWNlX2Jsb2NrJyB8ICdhcHBlbmQnO1xuICAgIHNlYXJjaF9zdHJpbmc/OiBzdHJpbmc7XG4gICAgbmV3X2NvZGU6IHN0cmluZztcbiAgICByZWFzb246IHN0cmluZztcbiAgfSk6IFByb21pc2U8c3RyaW5nPiB7XG4gICAgcmV0dXJuIHRyYWNlQWdlbnRDYWxsKCdjb2RlcicsIGFzeW5jICgpID0+IHtcbiAgICAgIC8vIFx1MDQxMlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RlxuICAgICAgaWYgKCFyZWFzb24gfHwgcmVhc29uLnRyaW0oKS5sZW5ndGggPCAxMCkge1xuICAgICAgICByZXR1cm4gJ1x1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMDogXHUwNDFGXHUwNDNFXHUwNDNCXHUwNDM1IFwicmVhc29uXCIgXHUwNDNFXHUwNDMxXHUwNDNFXHUwNDMyXFwnXHUwNDRGXHUwNDM3XHUwNDNBXHUwNDNFXHUwNDMyXHUwNDM1IChcdTA0M0NcdTA0NTZcdTA0M0QuIDEwIFx1MDQ0MVx1MDQzOFx1MDQzQ1x1MDQzMlx1MDQzRVx1MDQzQlx1MDQ1Nlx1MDQzMikuIFx1MDQxRlx1MDQzRVx1MDQ0Rlx1MDQ0MVx1MDQzRFx1MDQzOCBcdTA0MjdcdTA0MUVcdTA0MUNcdTA0MjMgXHUwNDQyXHUwNDM4IFx1MDQ0MFx1MDQzRVx1MDQzMVx1MDQzOFx1MDQ0OCBcdTA0NDZcdTA0NEUgXHUwNDM3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDQzLic7XG4gICAgICB9XG5cbiAgICAgIGlmICghbmV3X2NvZGUgfHwgbmV3X2NvZGUudHJpbSgpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICByZXR1cm4gJ1x1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMDogXHUwNDFGXHUwNDNFXHUwNDNCXHUwNDM1IFwibmV3X2NvZGVcIiBcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0M0VcdTA0MzZcdTA0M0RcdTA0NTQuIFx1MDQxRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzOSBcdTA0M0FcdTA0M0VcdTA0MzQuJztcbiAgICAgIH1cblxuICAgICAgaWYgKGFjdGlvbiA9PT0gJ3JlcGxhY2VfYmxvY2snICYmICghc2VhcmNoX3N0cmluZyB8fCBzZWFyY2hfc3RyaW5nLnRyaW0oKS5sZW5ndGggPT09IDApKSB7XG4gICAgICAgIHJldHVybiAnXHUwNDFGXHUwNDFFXHUwNDFDXHUwNDE4XHUwNDFCXHUwNDFBXHUwNDEwOiBcdTA0MTRcdTA0M0JcdTA0NEYgXCJyZXBsYWNlX2Jsb2NrXCIgXHUwNDNGXHUwNDNFXHUwNDQyXHUwNDQwXHUwNDU2XHUwNDMxXHUwNDM1XHUwNDNEIFwic2VhcmNoX3N0cmluZ1wiIFx1MjAxNCBcdTA0NDRcdTA0NDBcdTA0MzBcdTA0MzNcdTA0M0NcdTA0MzVcdTA0M0RcdTA0NDIgXHUwNDNBXHUwNDNFXHUwNDM0XHUwNDQzIFx1MDQ0Rlx1MDQzQVx1MDQzOFx1MDQzOSBcdTA0MzdcdTA0MzBcdTA0M0NcdTA0NTZcdTA0M0RcdTA0MzhcdTA0NDJcdTA0MzguJztcbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlTWFuYWdlci5nZXRTdGF0ZSgpO1xuICAgICAgc3RhdGUubGFzdF9maXhfaHlwb3RoZXNpcyA9IHJlYXNvbjtcblxuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5hcHBseUNvZGUoZmlsZV9wYXRoLCBhY3Rpb24sIG5ld19jb2RlLCBzZWFyY2hfc3RyaW5nKTtcbiAgICAgICAgdGhpcy5tYXJrRmlsZUNvbXBsZXRlZChzdGF0ZSwgZmlsZV9wYXRoKTtcbiAgICAgICAgdGhpcy5zdGF0ZU1hbmFnZXIudXBkYXRlU3RhdGUoc3RhdGUpO1xuXG4gICAgICAgIHJldHVybiAnW1NZU1RFTTogXHUwNDE3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDMwIFx1MDQzN1x1MDQzMFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQ0MVx1MDQzRVx1MDQzMlx1MDQzMFx1MDQzRFx1MDQzMC5dXFxuXFxuXHUyNzA1IFx1MDQyNFx1MDQzMFx1MDQzOVx1MDQzQiBcdTA0M0VcdTA0M0RcdTA0M0VcdTA0MzJcdTA0M0JcdTA0MzVcdTA0M0RcdTA0M0UuIFx1MDQxMlx1MDQxOFx1MDQxQVx1MDQxQlx1MDQxOFx1MDQyNyBjZWhfcWEgXHUwNDE0XHUwNDFCXHUwNDJGIFx1MDQxRlx1MDQxNVx1MDQyMFx1MDQxNVx1MDQxMlx1MDQwNlx1MDQyMFx1MDQxQVx1MDQxOC4nO1xuICAgICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgICAgY29uc3QgbXNnID0gZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLm1lc3NhZ2UgOiBTdHJpbmcoZXJyb3IpO1xuXG4gICAgICAgIGlmIChtc2cuaW5jbHVkZXMoJ1x1MDQzRFx1MDQzNSBcdTA0MzdcdTA0M0RcdTA0MzBcdTA0MzlcdTA0MzRcdTA0MzVcdTA0M0RcdTA0M0UgXHUwNDMyJykpIHtcbiAgICAgICAgICByZXR1cm4gYFx1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMDogJHttc2d9XFxuXHUwNDFGXHUwNDNFXHUwNDQwXHUwNDMwXHUwNDM0XHUwNDMwOiBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0MzBcdTA0MzkgY2VoX3Jlc2VhcmNoZXIgXHUwNDQ5XHUwNDNFXHUwNDMxIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ0Mlx1MDQzOCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgXHUwNDU2IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQ0Mlx1MDQzOCBcdTA0NDJcdTA0M0VcdTA0NDdcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDQ0XHUwNDQwXHUwNDMwXHUwNDMzXHUwNDNDXHUwNDM1XHUwNDNEXHUwNDQyLmA7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gYFx1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMDogJHttc2d9YDtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlDb2RlKGZpbGVQYXRoOiBzdHJpbmcsIGFjdGlvbjogc3RyaW5nLCBuZXdDb2RlOiBzdHJpbmcsIHNlYXJjaFN0cmluZz86IHN0cmluZyk6IHZvaWQge1xuICAgIGlmIChhY3Rpb24gPT09ICdjcmVhdGVfZmlsZScpIHtcbiAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGZpbGVQYXRoLCBuZXdDb2RlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBjdXJyZW50Q29udGVudCA9IHRoaXMuZmlsZU9wcy5yZWFkRmlsZVNhZmUoZmlsZVBhdGgpO1xuXG4gICAgaWYgKGFjdGlvbiA9PT0gJ3JlcGxhY2VfYmxvY2snKSB7XG4gICAgICBpZiAoIWN1cnJlbnRDb250ZW50LmluY2x1ZGVzKHNlYXJjaFN0cmluZyEpKSB7XG4gICAgICAgIHRocm93IG5ldyBFcnJvcihgXHUwNDI4XHUwNDNDXHUwNDMwXHUwNDQyXHUwNDNFXHUwNDNBIFx1MDQzQVx1MDQzRVx1MDQzNFx1MDQ0MyBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDM3XHUwNDMwXHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4IFx1MDQzRFx1MDQzNSBcdTA0MzdcdTA0M0RcdTA0MzBcdTA0MzlcdTA0MzRcdTA0MzVcdTA0M0RcdTA0M0UgXHUwNDMyICR7ZmlsZVBhdGh9LiBcdTA0MjFcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzFcdTA0NDNcdTA0MzkgXHUwNDQyXHUwNDNFXHUwNDQ3XHUwNDNEXHUwNDU2XHUwNDQ4XHUwNDM4XHUwNDM5IFx1MDQ0NFx1MDQ0MFx1MDQzMFx1MDQzM1x1MDQzQ1x1MDQzNVx1MDQzRFx1MDQ0Mi5gKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGZpbGVQYXRoLCBjdXJyZW50Q29udGVudC5yZXBsYWNlKHNlYXJjaFN0cmluZyEsIG5ld0NvZGUpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoYWN0aW9uID09PSAnYXBwZW5kJykge1xuICAgICAgdGhpcy5maWxlT3BzLndyaXRlRmlsZVNhZmUoZmlsZVBhdGgsIGN1cnJlbnRDb250ZW50ICsgJ1xcbicgKyBuZXdDb2RlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aHJvdyBuZXcgRXJyb3IoYFx1MDQxRFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzRVx1MDQzQ1x1MDQzMCBcdTA0MzRcdTA0NTZcdTA0NEY6ICR7YWN0aW9ufWApO1xuICB9XG5cbiAgcHJpdmF0ZSBtYXJrRmlsZUNvbXBsZXRlZChzdGF0ZTogQ2VoU3RhdGUsIGZpbGVQYXRoOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBzdGF0ZS5maWxlX3BsYW4uZmluZEluZGV4KGYgPT4gZi5wYXRoID09PSBmaWxlUGF0aCk7XG4gICAgaWYgKGlkeCA+PSAwKSB7XG4gICAgICBzdGF0ZS5maWxlX3BsYW5baWR4XS5zdGF0dXMgPSAnY29tcGxldGVkJztcbiAgICB9IGVsc2Uge1xuICAgICAgc3RhdGUuZmlsZV9wbGFuLnB1c2goeyBwYXRoOiBmaWxlUGF0aCwgc3RhdHVzOiAnY29tcGxldGVkJyB9KTtcbiAgICB9XG4gIH1cbn0iLCAiaW1wb3J0IHsgU3RhdGVNYW5hZ2VyIH0gZnJvbSAnLi4vY29yZS9TdGF0ZU1hbmFnZXInO1xuaW1wb3J0IHsgQ29tbWFuZFJ1bm5lciB9IGZyb20gJy4uL2NvcmUvQ29tbWFuZFJ1bm5lcic7XG5pbXBvcnQgeyB0cmFjZUFnZW50Q2FsbCB9IGZyb20gJy4uL2NvcmUvdGVsZW1ldHJ5JztcbmltcG9ydCB7IFFBRXJyb3JSZXBvcnQgfSBmcm9tICcuLi9jb3JlL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIENlaFFBIHtcbiAgbmFtZSA9ICdjZWhfcWEnO1xuICBkZXNjcmlwdGlvbiA9ICdcdTA0MTdcdTA0MzBcdTA0M0ZcdTA0NDNcdTA0NDFcdTA0M0FcdTA0MzBcdTA0NTQgXHUwNDQyXHUwNDM1XHUwNDQxXHUwNDQyXHUwNDM4LCBcdTA0M0FcdTA0M0JcdTA0MzBcdTA0NDFcdTA0MzhcdTA0NDRcdTA0NTZcdTA0M0FcdTA0NDNcdTA0NTQgXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDM4XHUwNDNCXHUwNDNBXHUwNDM4LCBcdTA0MzdcdTA0NDNcdTA0M0ZcdTA0MzhcdTA0M0RcdTA0NEZcdTA0NTQgXHUwNDNGXHUwNDQwXHUwNDM4IFx1MDQzN1x1MDQzMFx1MDQ0Nlx1MDQzOFx1MDQzQVx1MDQzQlx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ1Ni4nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgc3RhdGVNYW5hZ2VyOiBTdGF0ZU1hbmFnZXIsXG4gICAgcHJpdmF0ZSBjb21tYW5kUnVubmVyOiBDb21tYW5kUnVubmVyXG4gICkge31cblxuICBhc3luYyBjYWxsKHsgY29tbWFuZF90b19ydW4gfTogeyBjb21tYW5kX3RvX3J1bjogc3RyaW5nIH0pOiBQcm9taXNlPHN0cmluZz4ge1xuICAgIHJldHVybiB0cmFjZUFnZW50Q2FsbCgncWEnLCBhc3luYyAoKSA9PiB7XG4gICAgICBjb25zdCBzdGF0ZSA9IHRoaXMuc3RhdGVNYW5hZ2VyLmdldFN0YXRlKCk7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmNvbW1hbmRSdW5uZXIucnVuQ29tbWFuZChjb21tYW5kX3RvX3J1bik7XG5cbiAgICAgIGNvbnN0IGhhc0Vycm9yID0gcmVzdWx0LnN0ZGVyci5sZW5ndGggPiAwIHx8XG4gICAgICAgIHJlc3VsdC5zdGRvdXQuaW5jbHVkZXMoJ2Vycm9yJykgfHxcbiAgICAgICAgcmVzdWx0LnN0ZG91dC5pbmNsdWRlcygnRVJST1InKSB8fFxuICAgICAgICByZXN1bHQuc3Rkb3V0LmluY2x1ZGVzKCdGQUlMJyk7XG5cbiAgICAgIGlmICghaGFzRXJyb3IpIHtcbiAgICAgICAgc3RhdGUuaXRlcmF0aW9uX2NvdW50ID0gMDsgLy8gXHUwNDIxXHUwNDNBXHUwNDM4XHUwNDM0XHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzQlx1MDQ1Nlx1MDQ0N1x1MDQzOFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQzOFx1MDQzQSBcdTA0M0ZcdTA0NDBcdTA0MzggXHUwNDQzXHUwNDQxXHUwNDNGXHUwNDU2XHUwNDQ1XHUwNDQzXG4gICAgICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcblxuICAgICAgICBjb25zdCBkb2QgPSBzdGF0ZS5kZWZpbml0aW9uX29mX2RvbmU7XG4gICAgICAgIGlmIChkb2QubGVuZ3RoID09PSAwKSB7XG4gICAgICAgICAgcmV0dXJuIGBcdTI3MDUgXCIke2NvbW1hbmRfdG9fcnVufVwiIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQzOVx1MDQ0OFx1MDQzQlx1MDQzMC4gRGVmaW5pdGlvbiBvZiBEb25lIFx1MDQzRFx1MDQzNSBcdTA0MzJcdTA0MzhcdTA0MzdcdTA0M0RcdTA0MzBcdTA0NDdcdTA0MzVcdTA0M0RcdTA0M0UuYDtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm4gYFx1MjcwNSBcIiR7Y29tbWFuZF90b19ydW59XCIgXHUwNDNGXHUwNDQwXHUwNDNFXHUwNDM5XHUwNDQ4XHUwNDNCXHUwNDMwLiBcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDAgRGVmaW5pdGlvbiBvZiBEb25lOlxcbiR7ZG9kLm1hcChkID0+IGAtIFsgXSAke2R9YCkuam9pbignXFxuJyl9YDtcbiAgICAgIH1cblxuICAgICAgLy8gLS0tIFx1MDQxRlx1MDQxRVx1MDQxQ1x1MDQxOFx1MDQxQlx1MDQxQVx1MDQxMCAtLS1cbiAgICAgIHN0YXRlLml0ZXJhdGlvbl9jb3VudCA9IChzdGF0ZS5pdGVyYXRpb25fY291bnQgfHwgMCkgKyAxO1xuICAgICAgY29uc3QgZXJyb3JDb250ZXh0ID0gKHJlc3VsdC5zdGRlcnIgKyAnXFxuJyArIHJlc3VsdC5zdGRvdXQpLnRyaW0oKTtcbiAgICAgIHN0YXRlLmN1cnJlbnRfZXJyb3JfY29udGV4dCA9IGVycm9yQ29udGV4dDtcbiAgICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcblxuICAgICAgLy8gQW50aS1Mb29wOiA1IFx1MDQ0MVx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQzMSA9IFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzRlxuICAgICAgaWYgKHN0YXRlLml0ZXJhdGlvbl9jb3VudCA+PSA1KSB7XG4gICAgICAgIHJldHVybiBgXHVEODNEXHVERUQxIEZBVEFMOiAke3N0YXRlLml0ZXJhdGlvbl9jb3VudH0gXHUwNDNEXHUwNDM1XHUwNDMyXHUwNDM0XHUwNDMwXHUwNDNCXHUwNDM4XHUwNDQ1IFx1MDQ0MVx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQzMS4gXHUwNDE3XHUwNDIzXHUwNDFGXHUwNDE4XHUwNDFEXHUwNDE4XHUwNDIxXHUwNDJDLlxcblx1MDQxMlx1MDQzOFx1MDQzQVx1MDQzQlx1MDQzOFx1MDQ0NyBjZWhfYXNrX2h1bWFuIFx1MDQzNyByZWFzb249XCJmYXRhbF9lcnJvclwiLlxcblx1MDQxRVx1MDQ0MVx1MDQ0Mlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0RiBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzA6XFxuJHt0aGlzLnRydW5jYXRlKGVycm9yQ29udGV4dCwgNTAwKX1gO1xuICAgICAgfVxuXG4gICAgICAvLyBcdTA0MUFcdTA0M0JcdTA0MzBcdTA0NDFcdTA0MzhcdTA0NDRcdTA0NTZcdTA0M0FcdTA0MzBcdTA0NDZcdTA0NTZcdTA0NEZcbiAgICAgIGNvbnN0IGVycm9yVHlwZSA9IHRoaXMuY2xhc3NpZnlFcnJvcihlcnJvckNvbnRleHQpO1xuICAgICAgY29uc3Qgc3VnZ2VzdGlvbnMgPSB0aGlzLnN1Z2dlc3RGaXhlcyhlcnJvckNvbnRleHQsIGVycm9yVHlwZSk7XG5cbiAgICAgIGNvbnN0IHJlcG9ydDogUUFFcnJvclJlcG9ydCA9IHtcbiAgICAgICAgZXJyb3JfdHlwZTogZXJyb3JUeXBlLFxuICAgICAgICBlcnJvcl9jb250ZXh0OiB0aGlzLnRydW5jYXRlKGVycm9yQ29udGV4dCwgMTAwMCksXG4gICAgICAgIHN1Z2dlc3RlZF9oeXBvdGhlc2VzOiBzdWdnZXN0aW9ucyxcbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IHByZWZpeCA9IHN0YXRlLml0ZXJhdGlvbl9jb3VudCA+PSAzXG4gICAgICAgID8gYFx1MjZBMFx1RkUwRiBcdTA0MjFcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzFcdTA0MzAgJHtzdGF0ZS5pdGVyYXRpb25fY291bnR9LzUuIFx1MDQxN1x1MDQxQ1x1MDQwNlx1MDQxRFx1MDQxOCBcdTA0MUZcdTA0MDZcdTA0MTRcdTA0MjVcdTA0MDZcdTA0MTQgXHUyMDE0IFx1MDQzRlx1MDQzRVx1MDQzRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzRFx1MDQ1NiBcdTA0NDRcdTA0NTZcdTA0M0FcdTA0NDFcdTA0MzggXHUwNDNEXHUwNDM1IFx1MDQzRlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ0RVx1MDQ0RVx1MDQ0Mlx1MDQ0Qy5cXG5cXG5gXG4gICAgICAgIDogYFx1Mjc0QyBcdTA0MjFcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzFcdTA0MzAgJHtzdGF0ZS5pdGVyYXRpb25fY291bnR9LzUuXFxuXFxuYDtcblxuICAgICAgcmV0dXJuIHByZWZpeCArIEpTT04uc3RyaW5naWZ5KHJlcG9ydCwgbnVsbCwgMik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsYXNzaWZ5RXJyb3IoZXJyb3I6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgLy8gVHlwZVNjcmlwdFxuICAgIGlmIChlcnJvci5pbmNsdWRlcygnaXMgbm90IGFzc2lnbmFibGUgdG8nKSkgcmV0dXJuICdUeXBlU2NyaXB0IFR5cGUgRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnQ2Fubm90IGZpbmQgbW9kdWxlJykgfHwgZXJyb3IuaW5jbHVkZXMoJ0Nhbm5vdCBmaW5kIG5hbWUnKSkgcmV0dXJuICdJbXBvcnQvUmVmZXJlbmNlIEVycm9yJztcbiAgICBpZiAoZXJyb3IuaW5jbHVkZXMoJ1VuZXhwZWN0ZWQgdG9rZW4nKSB8fCBlcnJvci5pbmNsdWRlcygnU3ludGF4RXJyb3InKSkgcmV0dXJuICdTeW50YXggRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnUHJvcGVydHknKSAmJiBlcnJvci5pbmNsdWRlcygnZG9lcyBub3QgZXhpc3QnKSkgcmV0dXJuICdQcm9wZXJ0eSBBY2Nlc3MgRXJyb3InO1xuXG4gICAgLy8gUnVudGltZVxuICAgIGlmIChlcnJvci5pbmNsdWRlcygnUmVmZXJlbmNlRXJyb3InKSkgcmV0dXJuICdSdW50aW1lIFJlZmVyZW5jZSBFcnJvcic7XG4gICAgaWYgKGVycm9yLmluY2x1ZGVzKCdUeXBlRXJyb3InKSkgcmV0dXJuICdSdW50aW1lIFR5cGUgRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnUmFuZ2VFcnJvcicpKSByZXR1cm4gJ1JhbmdlIEVycm9yJztcblxuICAgIC8vIFN5c3RlbVxuICAgIGlmIChlcnJvci5pbmNsdWRlcygnVElNRU9VVCcpKSByZXR1cm4gJ1RpbWVvdXQgRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnRU5PRU5UJykpIHJldHVybiAnRmlsZSBOb3QgRm91bmQgRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnRUFDQ0VTJykgfHwgZXJyb3IuaW5jbHVkZXMoJ1Blcm1pc3Npb24gZGVuaWVkJykpIHJldHVybiAnUGVybWlzc2lvbiBFcnJvcic7XG4gICAgaWYgKGVycm9yLmluY2x1ZGVzKCdFTk9NRU0nKSB8fCBlcnJvci5pbmNsdWRlcygnaGVhcCBvdXQgb2YgbWVtb3J5JykpIHJldHVybiAnT3V0IG9mIE1lbW9yeSBFcnJvcic7XG5cbiAgICAvLyBUZXN0IGZyYW1ld29ya3NcbiAgICBpZiAoZXJyb3IuaW5jbHVkZXMoJ0Fzc2VydGlvbkVycm9yJykgfHwgZXJyb3IuaW5jbHVkZXMoJ2V4cGVjdCgnKSkgcmV0dXJuICdUZXN0IEFzc2VydGlvbiBFcnJvcic7XG4gICAgaWYgKGVycm9yLmluY2x1ZGVzKCdGQUlMJykpIHJldHVybiAnVGVzdCBGYWlsdXJlJztcblxuICAgIHJldHVybiAnVW5rbm93biBFcnJvcic7XG4gIH1cblxuICBwcml2YXRlIHN1Z2dlc3RGaXhlcyhlcnJvcjogc3RyaW5nLCBlcnJvclR5cGU6IHN0cmluZyk6IHN0cmluZ1tdIHtcbiAgICBjb25zdCBzdWdnZXN0aW9uczogc3RyaW5nW10gPSBbXTtcblxuICAgIGlmIChlcnJvclR5cGUgPT09ICdUeXBlU2NyaXB0IFR5cGUgRXJyb3InKSB7XG4gICAgICBzdWdnZXN0aW9ucy5wdXNoKCdcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDAgXHUwNDQyXHUwNDM4XHUwNDNGXHUwNDM4IFx1MjAxNCBcdTA0M0NcdTA0M0VcdTA0MzZcdTA0M0JcdTA0MzhcdTA0MzJcdTA0M0UgXHUwNDNGXHUwNDNFXHUwNDQyXHUwNDQwXHUwNDU2XHUwNDMxXHUwNDM1XHUwNDNEIGltcG9ydCBcdTA0NTZcdTA0M0RcdTA0NDJcdTA0MzVcdTA0NDBcdTA0NDRcdTA0MzVcdTA0MzlcdTA0NDFcdTA0NDMnKTtcbiAgICAgIHN1Z2dlc3Rpb25zLnB1c2goJ1x1MDQxRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQ0MCBcdTA0NDdcdTA0MzggQVBJIFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0M0VcdTA0NDdcdTA0NTZcdTA0M0FcdTA0NDNcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDQyXHUwNDM4XHUwNDNGIChzdHJpbmcgdnMgbnVtYmVyKScpO1xuICAgIH0gZWxzZSBpZiAoZXJyb3JUeXBlID09PSAnSW1wb3J0L1JlZmVyZW5jZSBFcnJvcicpIHtcbiAgICAgIHN1Z2dlc3Rpb25zLnB1c2goJ1x1MDQxRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQ0MCBcdTA0NDhcdTA0M0JcdTA0NEZcdTA0NDUgXHUwNDU2XHUwNDNDXHUwNDNGXHUwNDNFXHUwNDQwXHUwNDQyXHUwNDQzIFx1MDQ0Mlx1MDQzMCBcdTA0NDBcdTA0M0VcdTA0MzdcdTA0NDhcdTA0MzhcdTA0NDBcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzJyk7XG4gICAgICBzdWdnZXN0aW9ucy5wdXNoKCdcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDAgXHUwNDQ3XHUwNDM4IFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQiBcdTA0MzVcdTA0M0FcdTA0NDFcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0NDJcdTA0NDNcdTA0NTRcdTA0NDJcdTA0NENcdTA0NDFcdTA0NEYgXHUwNDM3IGluZGV4LnRzJyk7XG4gICAgfSBlbHNlIGlmIChlcnJvclR5cGUgPT09ICdTeW50YXggRXJyb3InKSB7XG4gICAgICBzdWdnZXN0aW9ucy5wdXNoKCdcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDAgXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDQxXHUwNDQzXHUwNDQyXHUwNDNEXHUwNDU2IFx1MDQzNFx1MDQ0M1x1MDQzNlx1MDQzQVx1MDQzOCwgXHUwNDNBXHUwNDNFXHUwNDNDXHUwNDM4LCBcdTA0M0FcdTA0NDBcdTA0MzBcdTA0M0ZcdTA0M0FcdTA0MzggXHUwNDM3IFx1MDQzQVx1MDQzRVx1MDQzQ1x1MDQzRVx1MDQ0RScpO1xuICAgIH0gZWxzZSBpZiAoZXJyb3JUeXBlID09PSAnVGltZW91dCBFcnJvcicpIHtcbiAgICAgIHN1Z2dlc3Rpb25zLnB1c2goJ1x1MDQxQVx1MDQzRVx1MDQzQ1x1MDQzMFx1MDQzRFx1MDQzNFx1MDQzMCBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzhcdTA0NDFcdTA0M0JcdTA0MzAgXHUyMDE0IFx1MDQzRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQ0MCBcdTA0NDdcdTA0MzggXHUwNDNEXHUwNDM1IFx1MDQ0N1x1MDQzNVx1MDQzQVx1MDQzMFx1MDQ1NCBcdTA0M0RcdTA0MzAgc3RkaW4gXHUwNDMwXHUwNDMxXHUwNDNFIFx1MDQzQ1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNlx1MDQ0MycpO1xuICAgIH0gZWxzZSBpZiAoZXJyb3JUeXBlID09PSAnRmlsZSBOb3QgRm91bmQgRXJyb3InKSB7XG4gICAgICBzdWdnZXN0aW9ucy5wdXNoKCdcdTA0MjRcdTA0MzBcdTA0MzlcdTA0M0IgXHUwNDNEXHUwNDM1IFx1MDQ1Nlx1MDQ0MVx1MDQzRFx1MDQ0M1x1MDQ1NCBcdTIwMTQgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDMyXHUwNDU2XHUwNDQwIFx1MDQ0OFx1MDQzQlx1MDQ0Rlx1MDQ0NSwgXHUwNDNDXHUwNDNFXHUwNDM2XHUwNDNCXHUwNDM4XHUwNDMyXHUwNDNFIFx1MDQ0Mlx1MDQ0MFx1MDQzNVx1MDQzMVx1MDQzMCBjcmVhdGVfZmlsZScpO1xuICAgIH0gZWxzZSBpZiAoZXJyb3JUeXBlID09PSAnUGVybWlzc2lvbiBFcnJvcicpIHtcbiAgICAgIHN1Z2dlc3Rpb25zLnB1c2goJ1x1MDQxRFx1MDQzNVx1MDQzQ1x1MDQzMCBcdTA0M0ZcdTA0NDBcdTA0MzBcdTA0MzIgXHUwNDNEXHUwNDMwIFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQi9cdTA0MzRcdTA0MzhcdTA0NDBcdTA0MzVcdTA0M0FcdTA0NDJcdTA0M0VcdTA0NDBcdTA0NTZcdTA0NEUgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzQlx1MDQzOFx1MDQ0NyBjZWhfYXNrX2h1bWFuJyk7XG4gICAgfSBlbHNlIGlmIChlcnJvclR5cGUgPT09ICdPdXQgb2YgTWVtb3J5IEVycm9yJykge1xuICAgICAgc3VnZ2VzdGlvbnMucHVzaCgnXHUwNDFEXHUwNDM1IFx1MDQzMlx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzMFx1MDQ0N1x1MDQzMFx1MDQ1NCBcdTA0M0ZcdTA0MzBcdTA0M0NcXCdcdTA0NEZcdTA0NDJcdTA0NTYgXHUyMDE0IFx1MDQzN1x1MDQzQ1x1MDQzNVx1MDQzRFx1MDQ0OCBcdTA0M0VcdTA0MzFcdTA0NDFcdTA0NEZcdTA0MzMgXHUwNDM0XHUwNDMwXHUwNDNEXHUwNDM4XHUwNDQ1IFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0M0VcdTA0M0ZcdTA0NDJcdTA0MzhcdTA0M0NcdTA0NTZcdTA0MzdcdTA0NDNcdTA0MzkgXHUwNDNBXHUwNDNFXHUwNDM0Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN1Z2dlc3Rpb25zLnB1c2goJ1x1MDQxRlx1MDQ0MFx1MDQzRVx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQzOSBlcnJvcl9jb250ZXh0IFx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQzNlx1MDQzRFx1MDQzRSBcdTA0NTYgXHUwNDM3XHUwNDNEXHUwNDMwXHUwNDM5XHUwNDM0XHUwNDM4IFx1MDQ0MFx1MDQ0Rlx1MDQzNFx1MDQzRVx1MDQzQSBcdTA0MzcgXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDM4XHUwNDNCXHUwNDNBXHUwNDNFXHUwNDRFJyk7XG4gICAgICBzdWdnZXN0aW9ucy5wdXNoKCdcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0MzBcdTA0MzkgY2VoX3Jlc2VhcmNoZXIgXHUwNDQ5XHUwNDNFXHUwNDMxIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ0Mlx1MDQzOCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgXHUwNDM3IFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQzRVx1MDQ0RScpO1xuICAgIH1cblxuICAgIHJldHVybiBzdWdnZXN0aW9ucztcbiAgfVxuXG4gIHByaXZhdGUgdHJ1bmNhdGUodGV4dDogc3RyaW5nLCBtYXhMZW5ndGg6IG51bWJlcik6IHN0cmluZyB7XG4gICAgaWYgKHRleHQubGVuZ3RoIDw9IG1heExlbmd0aCkgcmV0dXJuIHRleHQ7XG4gICAgcmV0dXJuIHRleHQuc3Vic3RyaW5nKDAsIG1heExlbmd0aCkgKyAnXFxuLi4uIChcdTA0M0VcdTA0MzFcdTA0NDBcdTA0NTZcdTA0MzdcdTA0MzBcdTA0M0RcdTA0M0UpJztcbiAgfVxufSIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBDZWhBc2tIdW1hbiB7XG4gIG5hbWUgPSAnY2VoX2Fza19odW1hbic7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQxN1x1MDQ0M1x1MDQzRlx1MDQzOFx1MDQzRFx1MDQ0Rlx1MDQ1NCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0M0RcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDU2IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0Mlx1MDQ0M1x1MDQ1NCBcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0MzAuJztcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHN0YXRlTWFuYWdlcjogU3RhdGVNYW5hZ2VyKSB7fVxuXG4gIGFzeW5jIGNhbGwoe1xuICAgIHF1ZXN0aW9uX3RvX3VzZXIsXG4gICAgcmVhc29uXG4gIH06IHtcbiAgICBxdWVzdGlvbl90b191c2VyOiBzdHJpbmc7XG4gICAgcmVhc29uOiAnbmVlZHNfYXBwcm92YWwnIHwgJ2ZhdGFsX2Vycm9yJyB8ICdjbGFyaWZpY2F0aW9uJztcbiAgfSk6IFByb21pc2U8c3RyaW5nPiB7XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlTWFuYWdlci5nZXRTdGF0ZSgpO1xuICAgIHN0YXRlLnN0YXR1cyA9ICdXQUlUSU5HX0ZPUl9VU0VSJztcbiAgICBzdGF0ZS5sYXN0X3F1ZXN0aW9uX3RvX3VzZXIgPSBxdWVzdGlvbl90b191c2VyO1xuICAgIHN0YXRlLndhaXRpbmdfcmVhc29uID0gcmVhc29uO1xuICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcblxuICAgIGNvbnN0IGVtb2ppID0gcmVhc29uID09PSAnZmF0YWxfZXJyb3InID8gJ1x1RDgzRFx1REVEMScgOiByZWFzb24gPT09ICduZWVkc19hcHByb3ZhbCcgPyAnXHVEODNFXHVERDE0JyA6ICdcdTI3NTMnO1xuXG4gICAgcmV0dXJuIGAke2Vtb2ppfSBcdTA0MTdcdTA0MjNcdTA0MUZcdTA0MThcdTA0MURcdTA0MTVcdTA0MURcdTA0MUUuIFx1MDQyN1x1MDQzNVx1MDQzQVx1MDQzMFx1MDQ0RSBcdTA0MzJcdTA0NTZcdTA0MzRcdTA0M0ZcdTA0M0VcdTA0MzJcdTA0NTZcdTA0MzRcdTA0NTYgXHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDQzXHUwNDMyXHUwNDMwXHUwNDQ3XHUwNDMwLlxcblxcblx1MDQxRlx1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0RjogJHtxdWVzdGlvbl90b191c2VyfVxcblx1MDQxRlx1MDQ0MFx1MDQzOFx1MDQ0N1x1MDQzOFx1MDQzRFx1MDQzMDogJHtyZWFzb259YDtcbiAgfVxufSIsICJpbXBvcnQgeyBQbHVnaW5Db250ZXh0LCB0b29sLCBUb29sc1Byb3ZpZGVyQ29udHJvbGxlciB9IGZyb20gJ0BsbXN0dWRpby9zZGsnO1xuaW1wb3J0IHsgeiB9IGZyb20gJ3pvZCc7XG5cbmltcG9ydCB7IENvbmZpZ1JlYWRlciB9IGZyb20gJy4vY29yZS9Db25maWdSZWFkZXInO1xuaW1wb3J0IHsgU3RhdGVNYW5hZ2VyIH0gZnJvbSAnLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5pbXBvcnQgeyBGaWxlT3BzIH0gZnJvbSAnLi9jb3JlL0ZpbGVPcHMnO1xuaW1wb3J0IHsgR2l0TWFuYWdlciB9IGZyb20gJy4vY29yZS9HaXRNYW5hZ2VyJztcbmltcG9ydCB7IENvbW1hbmRSdW5uZXIgfSBmcm9tICcuL2NvcmUvQ29tbWFuZFJ1bm5lcic7XG5cbmltcG9ydCB7IENlaE9yY2hlc3RyYXRvciB9IGZyb20gJy4vYWdlbnRzL2NlaF9vcmNoZXN0cmF0b3InO1xuaW1wb3J0IHsgQ2VoQXJjaGl0ZWN0IH0gZnJvbSAnLi9hZ2VudHMvY2VoX2FyY2hpdGVjdCc7XG5pbXBvcnQgeyBDZWhSZXNlYXJjaGVyIH0gZnJvbSAnLi9hZ2VudHMvY2VoX3Jlc2VhcmNoZXInO1xuaW1wb3J0IHsgQ2VoQ29kZXIgfSBmcm9tICcuL2FnZW50cy9jZWhfY29kZXInO1xuaW1wb3J0IHsgQ2VoUUEgfSBmcm9tICcuL2FnZW50cy9jZWhfcWEnO1xuaW1wb3J0IHsgQ2VoQXNrSHVtYW4gfSBmcm9tICcuL2FnZW50cy9jZWhfYXNrX2h1bWFuJztcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHRvb2xzUHJvdmlkZXIoY3RsOiBUb29sc1Byb3ZpZGVyQ29udHJvbGxlcikge1xuICBjb25zdCB3b3Jrc3BhY2VSb290ID0gJy4vd29ya3NwYWNlJztcblxuICBjb25zdCBjb25maWdSZWFkZXIgPSBuZXcgQ29uZmlnUmVhZGVyKHdvcmtzcGFjZVJvb3QpO1xuICBjb25zdCBzdGF0ZU1hbmFnZXIgPSBuZXcgU3RhdGVNYW5hZ2VyKHdvcmtzcGFjZVJvb3QpO1xuICBjb25zdCBmaWxlT3BzID0gbmV3IEZpbGVPcHMod29ya3NwYWNlUm9vdCk7XG4gIGNvbnN0IGdpdE1hbmFnZXIgPSBuZXcgR2l0TWFuYWdlcih3b3Jrc3BhY2VSb290KTtcbiAgY29uc3QgY29tbWFuZFJ1bm5lciA9IG5ldyBDb21tYW5kUnVubmVyKGNvbmZpZ1JlYWRlci5nZXRBbGxvd2VkQ29tbWFuZHMoKSwgd29ya3NwYWNlUm9vdCk7XG5cbiAgY29uc3Qgb3JjaGVzdHJhdG9yID0gbmV3IENlaE9yY2hlc3RyYXRvcihzdGF0ZU1hbmFnZXIsIGNvbmZpZ1JlYWRlcik7XG4gIGNvbnN0IGFyY2hpdGVjdCA9IG5ldyBDZWhBcmNoaXRlY3Qoc3RhdGVNYW5hZ2VyKTtcbiAgY29uc3QgcmVzZWFyY2hlciA9IG5ldyBDZWhSZXNlYXJjaGVyKGZpbGVPcHMpO1xuICBjb25zdCBjb2RlciA9IG5ldyBDZWhDb2RlcihzdGF0ZU1hbmFnZXIsIGZpbGVPcHMsIGNvbW1hbmRSdW5uZXIpO1xuICBjb25zdCBxYSA9IG5ldyBDZWhRQShzdGF0ZU1hbmFnZXIsIGNvbW1hbmRSdW5uZXIpO1xuICBjb25zdCBhc2tIdW1hbiA9IG5ldyBDZWhBc2tIdW1hbihzdGF0ZU1hbmFnZXIpO1xuXG4gIGNvbnN0IGFnZW50UHJvbXB0cyA9IGNvbmZpZ1JlYWRlci5nZXRBZ2VudFByb21wdHMoKTtcblxuICBmdW5jdGlvbiBhcHBseVN5c3RlbVByb21wdChyZXN1bHQ6IHN0cmluZywgcm9sZUtleTogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBzeXN0ZW1Qcm9tcHQgPSBhZ2VudFByb21wdHNbcm9sZUtleV07XG4gICAgaWYgKCFzeXN0ZW1Qcm9tcHQpIHJldHVybiByZXN1bHQ7XG4gICAgcmV0dXJuIGBbU1lTVEVNOiAke3N5c3RlbVByb21wdH1dXFxuXFxuJHtyZXN1bHR9YDtcbiAgfVxuXG4gIHJldHVybiBbXG4gICAgdG9vbCh7XG4gICAgICBuYW1lOiAnY2VoX29yY2hlc3RyYXRvcicsXG4gICAgICBkZXNjcmlwdGlvbjogJ1x1MDQxRVx1MDQ0MFx1MDQzQVx1MDQzNVx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Mlx1MDQzRVx1MDQ0MCBcdTIwMTQgXHUwNDNGXHUwNDQwXHUwNDM4XHUwNDM5XHUwNDNDXHUwNDMwXHUwNDU0IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0MiwgXHUwNDQxXHUwNDQyXHUwNDMyXHUwNDNFXHUwNDQwXHUwNDRFXHUwNDU0IFx1MDQzN1x1MDQzMFx1MDQzNFx1MDQzMFx1MDQ0N1x1MDQ0MywgXHUwNDNBXHUwNDNFXHUwNDNDXHUwNDU2XHUwNDQyXHUwNDM4XHUwNDQyXHUwNDRDIFx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzRFx1MDQzOFx1MDQzOSBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0QuJyxcbiAgICAgIHBhcmFtZXRlcnM6IHtcbiAgICAgICAgdXNlcl9yZXF1ZXN0OiB6LnN0cmluZygpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBvcmNoZXN0cmF0b3IuY2FsbChwYXJhbXMpO1xuICAgICAgICByZXR1cm4gYXBwbHlTeXN0ZW1Qcm9tcHQocmVzLCAnb3JjaGVzdHJhdG9yJyk7XG4gICAgICB9LFxuICAgIH0pLFxuXG4gICAgdG9vbCh7XG4gICAgICBuYW1lOiAnY2VoX2FyY2hpdGVjdCcsXG4gICAgICBkZXNjcmlwdGlvbjogJ1x1MDQxMFx1MDQ0MFx1MDQ0NVx1MDQ1Nlx1MDQ0Mlx1MDQzNVx1MDQzQVx1MDQ0Mlx1MDQzRVx1MDQ0MCBcdTIwMTQgXHUwNDM3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDU2XHUwNDMzXHUwNDMwXHUwNDU0IFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0JcdTA0NTZcdTA0MzIgXHUwNDU2IERlZmluaXRpb24gb2YgRG9uZS4gXHUwNDFDXHUwNDNFXHUwNDM0XHUwNDM1XHUwNDNCXHUwNDRDIFx1MDQyMVx1MDQxMFx1MDQxQ1x1MDQxMCBcdTA0MzJcdTA0MzhcdTA0NDBcdTA0NTZcdTA0NDhcdTA0NDNcdTA0NTQgXHUwNDRGXHUwNDNBXHUwNDU2IFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlx1MDQzOCBcdTA0NDFcdTA0NDJcdTA0MzJcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDJcdTA0MzguJyxcbiAgICAgIHBhcmFtZXRlcnM6IHtcbiAgICAgICAgcHJvcG9zZWRfZmlsZV9wbGFuOiB6LmFycmF5KHouc3RyaW5nKCkpLFxuICAgICAgICBkZWZpbml0aW9uX29mX2RvbmU6IHouYXJyYXkoei5zdHJpbmcoKSlcbiAgICAgIH0sXG4gICAgICBpbXBsZW1lbnRhdGlvbjogYXN5bmMgKHBhcmFtczogYW55KSA9PiB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGFyY2hpdGVjdC5jYWxsKHBhcmFtcyk7XG4gICAgICAgIHJldHVybiBhcHBseVN5c3RlbVByb21wdChyZXMsICdhcmNoaXRlY3QnKTtcbiAgICAgIH0sXG4gICAgfSksXG5cbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfcmVzZWFyY2hlcicsXG4gICAgICBkZXNjcmlwdGlvbjogJ1x1MDQxNFx1MDQzRVx1MDQ0MVx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQzRFx1MDQzOFx1MDQzQSBcdTIwMTQgXHUwNDQ3XHUwNDM4XHUwNDQyXHUwNDMwXHUwNDU0IFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQiBcdTA0M0ZcdTA0M0VcdTA0MzJcdTA0M0RcdTA0NTZcdTA0NDFcdTA0NDJcdTA0NEUgXHUwNDMwXHUwNDMxXHUwNDNFIFx1MDQzMlx1MDQzOFx1MDQ0Mlx1MDQ0Rlx1MDQzM1x1MDQ0M1x1MDQ1NCBcdTA0NDFcdTA0M0FcdTA0MzVcdTA0M0JcdTA0MzVcdTA0NDIgKFx1MDQ0MVx1MDQzOFx1MDQzM1x1MDQzRFx1MDQzMFx1MDQ0Mlx1MDQ0M1x1MDQ0MFx1MDQzOCkuJyxcbiAgICAgIHBhcmFtZXRlcnM6IHtcbiAgICAgICAgZmlsZV9wYXRoOiB6LnN0cmluZygpLFxuICAgICAgICBtb2RlOiB6LmVudW0oW1wiZnVsbFwiLCBcIm91dGxpbmVcIl0pLFxuICAgICAgICBxdWVyeTogei5zdHJpbmcoKS5vcHRpb25hbCgpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCByZXNlYXJjaGVyLmNhbGwocGFyYW1zKTtcbiAgICAgICAgcmV0dXJuIGFwcGx5U3lzdGVtUHJvbXB0KHJlcywgJ3Jlc2VhcmNoZXInKTtcbiAgICAgIH0sXG4gICAgfSksXG5cbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfY29kZXInLFxuICAgICAgZGVzY3JpcHRpb246ICdcdTA0MUZcdTA0NDBcdTA0M0VcdTA0MzNcdTA0NDBcdTA0MzBcdTA0M0NcdTA0NTZcdTA0NDFcdTA0NDIgXHUyMDE0IFx1MDQ0MVx1MDQ0Mlx1MDQzMlx1MDQzRVx1MDQ0MFx1MDQ0RVx1MDQ1NC9cdTA0NDBcdTA0MzVcdTA0MzRcdTA0MzBcdTA0MzNcdTA0NDNcdTA0NTQgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCLiByZWFzb24gPSBcdTA0NDdcdTA0M0VcdTA0M0NcdTA0NDMsIG5ld19jb2RlID0gXHUwNDQ5XHUwNDNFLicsXG4gICAgICBwYXJhbWV0ZXJzOiB7XG4gICAgICAgIGZpbGVfcGF0aDogei5zdHJpbmcoKSxcbiAgICAgICAgYWN0aW9uOiB6LmVudW0oW1wiY3JlYXRlX2ZpbGVcIiwgXCJyZXBsYWNlX2Jsb2NrXCIsIFwiYXBwZW5kXCJdKSxcbiAgICAgICAgc2VhcmNoX3N0cmluZzogei5zdHJpbmcoKS5vcHRpb25hbCgpLFxuICAgICAgICBuZXdfY29kZTogei5zdHJpbmcoKSxcbiAgICAgICAgcmVhc29uOiB6LnN0cmluZygpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBjb2Rlci5jYWxsKHBhcmFtcyk7XG4gICAgICAgIHJldHVybiBhcHBseVN5c3RlbVByb21wdChyZXMsICdjb2RlcicpO1xuICAgICAgfSxcbiAgICB9KSxcblxuICAgIHRvb2woe1xuICAgICAgbmFtZTogJ2NlaF9xYScsXG4gICAgICBkZXNjcmlwdGlvbjogJ1FBIFx1MjAxNCBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0NDNcdTA0NDFcdTA0M0FcdTA0MzBcdTA0NTQgXHUwNDNBXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDNEXHUwNDM0XHUwNDQzLCBcdTA0M0FcdTA0M0JcdTA0MzBcdTA0NDFcdTA0MzhcdTA0NDRcdTA0NTZcdTA0M0FcdTA0NDNcdTA0NTQgXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDM4XHUwNDNCXHUwNDNBXHUwNDM4LCBcdTA0MzdcdTA0NDNcdTA0M0ZcdTA0MzhcdTA0M0RcdTA0NEZcdTA0NTQgXHUwNDNGXHUwNDQwXHUwNDM4IFx1MDQzN1x1MDQzMFx1MDQ0Nlx1MDQzOFx1MDQzQVx1MDQzQlx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ1Ni4nLFxuICAgICAgcGFyYW1ldGVyczoge1xuICAgICAgICBjb21tYW5kX3RvX3J1bjogei5zdHJpbmcoKVxuICAgICAgfSxcbiAgICAgIGltcGxlbWVudGF0aW9uOiBhc3luYyAocGFyYW1zOiBhbnkpID0+IHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgcWEuY2FsbChwYXJhbXMpO1xuICAgICAgICByZXR1cm4gYXBwbHlTeXN0ZW1Qcm9tcHQocmVzLCAncWEnKTtcbiAgICAgIH0sXG4gICAgfSksXG5cbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfYXNrX2h1bWFuJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnXHUwNDE3XHUwNDQzXHUwNDNGXHUwNDM4XHUwNDNEXHUwNDRGXHUwNDU0IFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQ0Nlx1MDQzNVx1MDQ0MSBcdTA0NTYgXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyXHUwNDQzXHUwNDU0IFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQ0N1x1MDQzMC4nLFxuICAgICAgcGFyYW1ldGVyczoge1xuICAgICAgICBxdWVzdGlvbl90b191c2VyOiB6LnN0cmluZygpLFxuICAgICAgICByZWFzb246IHouZW51bShbXCJuZWVkc19hcHByb3ZhbFwiLCBcImZhdGFsX2Vycm9yXCIsIFwiY2xhcmlmaWNhdGlvblwiXSlcbiAgICAgIH0sXG4gICAgICBpbXBsZW1lbnRhdGlvbjogYXN5bmMgKHBhcmFtczogYW55KSA9PiB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGFza0h1bWFuLmNhbGwocGFyYW1zKTtcbiAgICAgICAgcmV0dXJuIFN0cmluZyhyZXMpO1xuICAgICAgfSxcbiAgICB9KVxuICBdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbWFpbihjb250ZXh0OiBQbHVnaW5Db250ZXh0KSB7XG4gIGNvbnRleHQud2l0aFRvb2xzUHJvdmlkZXIodG9vbHNQcm92aWRlcik7XG4gIGNvbnNvbGUubG9nKCdcdTI3MDUgQy5FLkguIHYyLjAgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDMzXHUwNDU2XHUwNDNEIFx1MDQzN1x1MDQzMFx1MDQzMlx1MDQzMFx1MDQzRFx1MDQ0Mlx1MDQzMFx1MDQzNlx1MDQzNVx1MDQzRFx1MDQzRSEnKTtcbn1cbiIsICJpbXBvcnQgeyBMTVN0dWRpb0NsaWVudCwgdHlwZSBQbHVnaW5Db250ZXh0IH0gZnJvbSBcIkBsbXN0dWRpby9zZGtcIjtcblxuZGVjbGFyZSB2YXIgcHJvY2VzczogYW55O1xuXG4vLyBXZSByZWNlaXZlIHJ1bnRpbWUgaW5mb3JtYXRpb24gaW4gdGhlIGVudmlyb25tZW50IHZhcmlhYmxlcy5cbmNvbnN0IGNsaWVudElkZW50aWZpZXIgPSBwcm9jZXNzLmVudi5MTVNfUExVR0lOX0NMSUVOVF9JREVOVElGSUVSO1xuY29uc3QgY2xpZW50UGFzc2tleSA9IHByb2Nlc3MuZW52LkxNU19QTFVHSU5fQ0xJRU5UX1BBU1NLRVk7XG5jb25zdCBiYXNlVXJsID0gcHJvY2Vzcy5lbnYuTE1TX1BMVUdJTl9CQVNFX1VSTDtcblxuY29uc3QgY2xpZW50ID0gbmV3IExNU3R1ZGlvQ2xpZW50KHtcbiAgY2xpZW50SWRlbnRpZmllcixcbiAgY2xpZW50UGFzc2tleSxcbiAgYmFzZVVybCxcbn0pO1xuXG4oZ2xvYmFsVGhpcyBhcyBhbnkpLl9fTE1TX1BMVUdJTl9DT05URVhUID0gdHJ1ZTtcblxubGV0IHByZWRpY3Rpb25Mb29wSGFuZGxlclNldCA9IGZhbHNlO1xubGV0IHByb21wdFByZXByb2Nlc3NvclNldCA9IGZhbHNlO1xubGV0IGNvbmZpZ1NjaGVtYXRpY3NTZXQgPSBmYWxzZTtcbmxldCBnbG9iYWxDb25maWdTY2hlbWF0aWNzU2V0ID0gZmFsc2U7XG5sZXQgdG9vbHNQcm92aWRlclNldCA9IGZhbHNlO1xubGV0IGdlbmVyYXRvclNldCA9IGZhbHNlO1xuXG5jb25zdCBzZWxmUmVnaXN0cmF0aW9uSG9zdCA9IGNsaWVudC5wbHVnaW5zLmdldFNlbGZSZWdpc3RyYXRpb25Ib3N0KCk7XG5cbmNvbnN0IHBsdWdpbkNvbnRleHQ6IFBsdWdpbkNvbnRleHQgPSB7XG4gIHdpdGhQcmVkaWN0aW9uTG9vcEhhbmRsZXI6IChnZW5lcmF0ZSkgPT4ge1xuICAgIGlmIChwcmVkaWN0aW9uTG9vcEhhbmRsZXJTZXQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIlByZWRpY3Rpb25Mb29wSGFuZGxlciBhbHJlYWR5IHJlZ2lzdGVyZWRcIik7XG4gICAgfVxuICAgIGlmICh0b29sc1Byb3ZpZGVyU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJQcmVkaWN0aW9uTG9vcEhhbmRsZXIgY2Fubm90IGJlIHVzZWQgd2l0aCBhIHRvb2xzIHByb3ZpZGVyXCIpO1xuICAgIH1cblxuICAgIHByZWRpY3Rpb25Mb29wSGFuZGxlclNldCA9IHRydWU7XG4gICAgc2VsZlJlZ2lzdHJhdGlvbkhvc3Quc2V0UHJlZGljdGlvbkxvb3BIYW5kbGVyKGdlbmVyYXRlKTtcbiAgICByZXR1cm4gcGx1Z2luQ29udGV4dDtcbiAgfSxcbiAgd2l0aFByb21wdFByZXByb2Nlc3NvcjogKHByZXByb2Nlc3MpID0+IHtcbiAgICBpZiAocHJvbXB0UHJlcHJvY2Vzc29yU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJQcm9tcHRQcmVwcm9jZXNzb3IgYWxyZWFkeSByZWdpc3RlcmVkXCIpO1xuICAgIH1cbiAgICBwcm9tcHRQcmVwcm9jZXNzb3JTZXQgPSB0cnVlO1xuICAgIHNlbGZSZWdpc3RyYXRpb25Ib3N0LnNldFByb21wdFByZXByb2Nlc3NvcihwcmVwcm9jZXNzKTtcbiAgICByZXR1cm4gcGx1Z2luQ29udGV4dDtcbiAgfSxcbiAgd2l0aENvbmZpZ1NjaGVtYXRpY3M6IChjb25maWdTY2hlbWF0aWNzKSA9PiB7XG4gICAgaWYgKGNvbmZpZ1NjaGVtYXRpY3NTZXQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkNvbmZpZyBzY2hlbWF0aWNzIGFscmVhZHkgcmVnaXN0ZXJlZFwiKTtcbiAgICB9XG4gICAgY29uZmlnU2NoZW1hdGljc1NldCA9IHRydWU7XG4gICAgc2VsZlJlZ2lzdHJhdGlvbkhvc3Quc2V0Q29uZmlnU2NoZW1hdGljcyhjb25maWdTY2hlbWF0aWNzKTtcbiAgICByZXR1cm4gcGx1Z2luQ29udGV4dDtcbiAgfSxcbiAgd2l0aEdsb2JhbENvbmZpZ1NjaGVtYXRpY3M6IChnbG9iYWxDb25maWdTY2hlbWF0aWNzKSA9PiB7XG4gICAgaWYgKGdsb2JhbENvbmZpZ1NjaGVtYXRpY3NTZXQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkdsb2JhbCBjb25maWcgc2NoZW1hdGljcyBhbHJlYWR5IHJlZ2lzdGVyZWRcIik7XG4gICAgfVxuICAgIGdsb2JhbENvbmZpZ1NjaGVtYXRpY3NTZXQgPSB0cnVlO1xuICAgIHNlbGZSZWdpc3RyYXRpb25Ib3N0LnNldEdsb2JhbENvbmZpZ1NjaGVtYXRpY3MoZ2xvYmFsQ29uZmlnU2NoZW1hdGljcyk7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG4gIHdpdGhUb29sc1Byb3ZpZGVyOiAodG9vbHNQcm92aWRlcikgPT4ge1xuICAgIGlmICh0b29sc1Byb3ZpZGVyU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJUb29scyBwcm92aWRlciBhbHJlYWR5IHJlZ2lzdGVyZWRcIik7XG4gICAgfVxuICAgIGlmIChwcmVkaWN0aW9uTG9vcEhhbmRsZXJTZXQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIlRvb2xzIHByb3ZpZGVyIGNhbm5vdCBiZSB1c2VkIHdpdGggYSBwcmVkaWN0aW9uTG9vcEhhbmRsZXJcIik7XG4gICAgfVxuXG4gICAgdG9vbHNQcm92aWRlclNldCA9IHRydWU7XG4gICAgc2VsZlJlZ2lzdHJhdGlvbkhvc3Quc2V0VG9vbHNQcm92aWRlcih0b29sc1Byb3ZpZGVyKTtcbiAgICByZXR1cm4gcGx1Z2luQ29udGV4dDtcbiAgfSxcbiAgd2l0aEdlbmVyYXRvcjogKGdlbmVyYXRvcikgPT4ge1xuICAgIGlmIChnZW5lcmF0b3JTZXQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihcIkdlbmVyYXRvciBhbHJlYWR5IHJlZ2lzdGVyZWRcIik7XG4gICAgfVxuXG4gICAgZ2VuZXJhdG9yU2V0ID0gdHJ1ZTtcbiAgICBzZWxmUmVnaXN0cmF0aW9uSG9zdC5zZXRHZW5lcmF0b3IoZ2VuZXJhdG9yKTtcbiAgICByZXR1cm4gcGx1Z2luQ29udGV4dDtcbiAgfSxcbn07XG5cbmltcG9ydChcIi4vLi4vc3JjL2luZGV4LnRzXCIpLnRoZW4oYXN5bmMgbW9kdWxlID0+IHtcbiAgcmV0dXJuIGF3YWl0IG1vZHVsZS5tYWluKHBsdWdpbkNvbnRleHQpO1xufSkudGhlbigoKSA9PiB7XG4gIHNlbGZSZWdpc3RyYXRpb25Ib3N0LmluaXRDb21wbGV0ZWQoKTtcbn0pLmNhdGNoKChlcnJvcikgPT4ge1xuICBjb25zb2xlLmVycm9yKFwiRmFpbGVkIHRvIGV4ZWN1dGUgdGhlIG1haW4gZnVuY3Rpb24gb2YgdGhlIHBsdWdpbi5cIik7XG4gIGNvbnNvbGUuZXJyb3IoZXJyb3IpO1xufSk7XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLFFBQ0EsTUFLSSxNQU9FLGdCQU1PO0FBbkJiO0FBQUE7QUFBQTtBQUFBLFNBQW9CO0FBQ3BCLFdBQXNCO0FBTXRCLFFBQUk7QUFDRixhQUFPLFFBQVEsTUFBTTtBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUVBLElBQU0saUJBQWlCO0FBQUEsTUFDckIsZ0JBQWdCO0FBQUEsTUFDaEIsa0JBQWtCLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVSxLQUFLO0FBQUEsTUFDeEQsZ0JBQWdCLENBQUM7QUFBQSxJQUNuQjtBQUVPLElBQU0sZUFBTixNQUFtQjtBQUFBLE1BQ2hCO0FBQUEsTUFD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c0NBQXNDO0FBQUEsSUFDeEQ7QUFDQSwwQkFBc0I7QUFDdEIseUJBQXFCLG9CQUFvQixnQkFBZ0I7QUFDekQsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBLDRCQUE0QixDQUFDLDJCQUEyQjtBQUN0RCxRQUFJLDJCQUEyQjtBQUM3QixZQUFNLElBQUksTUFBTSw2Q0FBNkM7QUFBQSxJQUMvRDtBQUNBLGdDQUE0QjtBQUM1Qix5QkFBcUIsMEJBQTBCLHNCQUFzQjtBQUNyRSxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBQ0EsbUJBQW1CLENBQUNDLG1CQUFrQjtBQUNwQyxRQUFJLGtCQUFrQjtBQUNwQixZQUFNLElBQUksTUFBTSxtQ0FBbUM7QUFBQSxJQUNyRDtBQUNBLFFBQUksMEJBQTBCO0FBQzVCLFlBQU0sSUFBSSxNQUFNLDREQUE0RDtBQUFBLElBQzlFO0FBRUEsdUJBQW1CO0FBQ25CLHlCQUFxQixpQkFBaUJBLGNBQWE7QUFDbkQsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBLGVBQWUsQ0FBQyxjQUFjO0FBQzVCLFFBQUksY0FBYztBQUNoQixZQUFNLElBQUksTUFBTSw4QkFBOEI7QUFBQSxJQUNoRDtBQUVBLG1CQUFlO0FBQ2YseUJBQXFCLGFBQWEsU0FBUztBQUMzQyxXQUFPO0FBQUEsRUFDVDtBQUNGO0FBRUEsd0RBQTRCLEtBQUssT0FBTUMsWUFBVTtBQUMvQyxTQUFPLE1BQU1BLFFBQU8sS0FBSyxhQUFhO0FBQ3hDLENBQUMsRUFBRSxLQUFLLE1BQU07QUFDWix1QkFBcUIsY0FBYztBQUNyQyxDQUFDLEVBQUUsTUFBTSxDQUFDLFVBQVU7QUFDbEIsVUFBUSxNQUFNLG9EQUFvRDtBQUNsRSxVQUFRLE1BQU0sS0FBSztBQUNyQixDQUFDOyIsCiAgIm5hbWVzIjogWyJmcyIsICJwYXRoIiwgImZzIiwgInBhdGgiLCAicGF0aCIsICJyZXNvbHZlIiwgImltcG9ydF9zZGsiLCAidG9vbHNQcm92aWRlciIsICJtb2R1bGUiXQp9Cg==
