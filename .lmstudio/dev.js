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
var fs, path, import_yaml, ConfigReader;
var init_ConfigReader = __esm({
  "src/core/ConfigReader.ts"() {
    "use strict";
    fs = __toESM(require("fs"));
    path = __toESM(require("path"));
    import_yaml = __toESM(require("yaml"));
    ConfigReader = class {
      config;
      configPath;
      constructor(workspaceRoot) {
        this.configPath = path.join(workspaceRoot, ".ceh-config.yaml");
        this.loadConfig();
      }
      loadConfig() {
        if (!fs.existsSync(this.configPath)) {
          throw new Error(`\u0424\u0430\u0439\u043B \u043A\u043E\u043D\u0444\u0456\u0433\u0443\u0440\u0430\u0446\u0456\u0457 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E: ${this.configPath}`);
        }
        const configContent = fs.readFileSync(this.configPath, "utf8");
        this.config = import_yaml.default.parse(configContent);
        if (!this.config.workspace_root || !this.config.allowed_commands || !this.config.agents_prompts) {
          throw new Error("\u041D\u0435\u043A\u043E\u0440\u0435\u043A\u0442\u043D\u0438\u0439 .ceh-config.yaml: \u0432\u0456\u0434\u0441\u0443\u0442\u043D\u0456 \u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u0456 \u043F\u043E\u043B\u044F");
        }
      }
      getWorkspaceRoot() {
        return this.config.workspace_root;
      }
      getAllowedCommands() {
        return this.config.allowed_commands;
      }
      getAgentPrompts() {
        return this.config.agents_prompts || {};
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
      constructor(allowedCommands) {
        this.allowedCommands = allowedCommands;
      }
      runCommand(command) {
        return new Promise((resolve3, reject) => {
          const cmdName = command.split(" ")[0];
          if (!this.allowedCommands.includes(cmdName)) {
            resolve3({
              stdout: "",
              stderr: `Error: Command '${cmdName}' is not allowed. Allowed: ${this.allowedCommands.join(", ")}`
            });
            return;
          }
          (0, import_child_process.exec)(command, (error, stdout, stderr) => {
            if (error) {
              resolve3({ stdout, stderr });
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
      description = "\u0410\u043D\u0430\u043B\u0456\u0437\u0443\u0454 \u0437\u0430\u043F\u0438\u0442 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430 \u0456 \u0433\u0435\u043D\u0435\u0440\u0443\u0454 \u0434\u0435\u0442\u0430\u043B\u044C\u043D\u0438\u0439 \u043F\u043B\u0430\u043D \u0444\u0430\u0439\u043B\u0456\u0432 \u0442\u0430 \u043A\u0440\u0438\u0442\u0435\u0440\u0456\u0457\u0432 \u0443\u0441\u043F\u0456\u0445\u0443 (Definition of Done).";
      async call({ user_request }) {
        const plan = this.generateFilePlan(user_request);
        const definitionOfDone = this.generateDefinitionOfDone(user_request);
        const state = this.stateManager.getState();
        state.file_plan = plan.map((path5) => ({ path: path5, status: "pending" }));
        state.definition_of_done = definitionOfDone;
        state.current_phase = "CODING";
        this.stateManager.updateState(state);
        return `
[SYSTEM: \u0422\u0438 \u0410\u0440\u0445\u0456\u0442\u0435\u043A\u0442\u043E\u0440. \u0422\u0432\u043E\u044F \u0437\u0430\u0434\u0430\u0447\u0430 \u2014 \u0440\u043E\u0437\u0431\u0438\u0442\u0438 \u0437\u0430\u043F\u0438\u0442 \u043D\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u0456 \u0444\u0430\u0439\u043B\u0438 \u0442\u0430 \u043A\u0440\u0438\u0442\u0435\u0440\u0456\u0457 \u043F\u0435\u0440\u0435\u0432\u0456\u0440\u043A\u0438.]

\u2705 \u041F\u043B\u0430\u043D \u0441\u0444\u043E\u0440\u043C\u043E\u0432\u0430\u043D\u043E:

${plan.map((p) => `- \`${p}\``).join("\n")}

\u{1F3AF} \u041A\u0440\u0438\u0442\u0435\u0440\u0456\u0457 \u0443\u0441\u043F\u0456\u0445\u0443 (Definition of Done):
${definitionOfDone.map((d) => `- ${d}`).join("\n")}

\u27A1\uFE0F \u0422\u0435\u043F\u0435\u0440 \u0432\u0438\u043A\u043B\u0438\u0447 ceh_coder \u0434\u043B\u044F \u043F\u0435\u0440\u0448\u043E\u0433\u043E \u0444\u0430\u0439\u043B\u0443 \u0437\u0456 \u0441\u043F\u0438\u0441\u043A\u0443, \u0430\u0431\u043E ceh_researcher, \u044F\u043A\u0449\u043E \u0442\u0440\u0435\u0431\u0430 \u0434\u0456\u0437\u043D\u0430\u0442\u0438\u0441\u044F \u043F\u0440\u043E \u0456\u0441\u043D\u0443\u044E\u0447\u0438\u0439 \u043A\u043E\u0434.
    `.trim();
      }
      generateFilePlan(user_request) {
        const requestLower = user_request.toLowerCase();
        if (requestLower.includes("\u043A\u043D\u043E\u043F\u043A\u0430") && requestLower.includes("\u0437\u0432\u043E\u0440\u043E\u0442\u043D\u0456\u0439 \u0437\u0432\u2019\u044F\u0437\u043E\u043A")) {
          return [
            "src/components/FeedbackButton.tsx",
            "src/styles/feedback-button.css",
            "src/lib/feedbackService.ts",
            "tests/unit/FeedbackButton.test.tsx"
          ];
        }
        if (requestLower.includes("\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F") || requestLower.includes("\u043B\u043E\u0433\u0456\u043D")) {
          return [
            "src/auth/LoginForm.tsx",
            "src/auth/useAuth.ts",
            "src/api/authApi.ts",
            "src/lib/jwtUtils.ts",
            "tests/e2e/login.spec.js"
          ];
        }
        if (requestLower.includes("\u0442\u0430\u0431\u043B\u0438\u0446\u044F") && requestLower.includes("\u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0456\u0432")) {
          return [
            "src/components/UserTable.tsx",
            "src/api/userApi.ts",
            "src/types/User.ts",
            "src/store/usersStore.ts",
            "tests/unit/UserTable.test.tsx"
          ];
        }
        const baseName = user_request.replace(/[^a-zA-Z0-9]/g, "-").slice(0, 30);
        return [
          `src/components/${baseName}.tsx`,
          `src/lib/${baseName}Service.ts`,
          `tests/unit/${baseName}.test.tsx`
        ];
      }
      generateDefinitionOfDone(user_request) {
        const requestLower = user_request.toLowerCase();
        if (requestLower.includes("\u043A\u043D\u043E\u043F\u043A\u0430") && requestLower.includes("\u0437\u0432\u043E\u0440\u043E\u0442\u043D\u0456\u0439 \u0437\u0432\u2019\u044F\u0437\u043E\u043A")) {
          return [
            "\u041A\u043D\u043E\u043F\u043A\u0430 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0430\u0454\u0442\u044C\u0441\u044F \u0443 \u043D\u0438\u0436\u043D\u044C\u043E\u043C\u0443 \u043F\u0440\u0430\u0432\u043E\u043C\u0443 \u043A\u0443\u0442\u0456 \u0435\u043A\u0440\u0430\u043D\u0443",
            "\u041F\u0440\u0438 \u043A\u043B\u0456\u043A\u0443 \u0432\u0456\u0434\u043A\u0440\u0438\u0432\u0430\u0454\u0442\u044C\u0441\u044F \u0444\u043E\u0440\u043C\u0430 \u0437 \u043F\u043E\u043B\u044F\u043C\u0438: \u0456\u043C'\u044F, email, \u043F\u043E\u0432\u0456\u0434\u043E\u043C\u043B\u0435\u043D\u043D\u044F",
            "\u0424\u043E\u0440\u043C\u0430 \u0432\u0456\u0434\u043F\u0440\u0430\u0432\u043B\u044F\u0454 \u0434\u0430\u043D\u0456 \u043D\u0430 /api/feedback (POST)",
            "\u041F\u0456\u0441\u043B\u044F \u0443\u0441\u043F\u0456\u0448\u043D\u043E\u0457 \u0432\u0456\u0434\u043F\u0440\u0430\u0432\u043A\u0438 \u2014 \u0441\u043F\u043B\u0438\u0432\u0430\u0454 \u043F\u043E\u0432\u0456\u0434\u043E\u043C\u043B\u0435\u043D\u043D\u044F \xAB\u0414\u044F\u043A\u0443\u0454\u043C\u043E!\xBB",
            "\u0422\u0435\u0441\u0442 \u043F\u043E\u043A\u0440\u0438\u0432\u0430\u0454 \u043A\u043B\u0456\u043A, \u0432\u0456\u0434\u043F\u0440\u0430\u0432\u043B\u0435\u043D\u043D\u044F \u0442\u0430 \u043E\u0431\u0440\u043E\u0431\u043A\u0443 \u043F\u043E\u043C\u0438\u043B\u043E\u043A"
          ];
        }
        if (requestLower.includes("\u0430\u0432\u0442\u043E\u0440\u0438\u0437\u0430\u0446\u0456\u044F") || requestLower.includes("\u043B\u043E\u0433\u0456\u043D")) {
          return [
            '\u0424\u043E\u0440\u043C\u0430 \u043C\u0430\u0454 \u043F\u043E\u043B\u044F: email, \u043F\u0430\u0440\u043E\u043B\u044C, \u043A\u043D\u043E\u043F\u043A\u0430 "\u0423\u0432\u0456\u0439\u0442\u0438"',
            "\u041F\u0440\u0438 \u043D\u0435\u043F\u0440\u0430\u0432\u0438\u043B\u044C\u043D\u0438\u0445 \u0434\u0430\u043D\u0438\u0445 \u2014 \u0432\u0438\u0432\u043E\u0434\u0438\u0442\u044C\u0441\u044F \u043F\u043E\u043C\u0438\u043B\u043A\u0430",
            "\u041F\u0440\u0438 \u0443\u0441\u043F\u0456\u0448\u043D\u043E\u043C\u0443 \u0432\u0445\u043E\u0434\u0456 \u2014 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u0454\u0442\u044C\u0441\u044F JWT \u0443 localStorage",
            "\u041F\u0456\u0441\u043B\u044F \u0432\u0445\u043E\u0434\u0443 \u2014 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447 \u043F\u0435\u0440\u0435\u043D\u0430\u043F\u0440\u0430\u0432\u043B\u044F\u0454\u0442\u044C\u0441\u044F \u043D\u0430 /dashboard",
            "\u0422\u0435\u0441\u0442 \u043F\u043E\u043A\u0440\u0438\u0432\u0430\u0454 \u0432\u0430\u043B\u0456\u0434\u0430\u0446\u0456\u044E, \u0437\u0430\u043F\u0438\u0442\u0438 \u0434\u043E API \u0442\u0430 \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043D\u044F \u0441\u0435\u0441\u0456\u0457"
          ];
        }
        if (requestLower.includes("\u0442\u0430\u0431\u043B\u0438\u0446\u044F") && requestLower.includes("\u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0456\u0432")) {
          return [
            "\u0422\u0430\u0431\u043B\u0438\u0446\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0443\u0454 \u0441\u043F\u0438\u0441\u043E\u043A \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0456\u0432 \u0437 /api/users",
            "\u041F\u043E\u043A\u0430\u0437\u0443\u0454: \u0456\u043C'\u044F, email, \u0440\u043E\u043B\u044C, \u0434\u0430\u0442\u0430 \u0440\u0435\u0454\u0441\u0442\u0440\u0430\u0446\u0456\u0457",
            "\u0404 \u043F\u0430\u0433\u0456\u043D\u0430\u0446\u0456\u044F (20 \u0435\u043B\u0435\u043C\u0435\u043D\u0442\u0456\u0432 \u043D\u0430 \u0441\u0442\u043E\u0440\u0456\u043D\u043A\u0443)",
            "\u0429\u0435 \u0454 \u043F\u043E\u0448\u0443\u043A \u0437\u0430 \u0456\u043C\u0435\u043D\u0435\u043C/\u043F\u043E\u0448\u0442\u043E\u044E",
            "\u0422\u0435\u0441\u0442 \u043F\u043E\u043A\u0440\u0438\u0432\u0430\u0454 \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F, \u043F\u043E\u0448\u0443\u043A \u0442\u0430 \u043F\u0430\u0433\u0456\u043D\u0430\u0446\u0456\u044E"
          ];
        }
        return [
          `\u041A\u043E\u0434 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0454 \u0441\u0442\u0438\u043B\u044E \u043F\u0440\u043E\u0435\u043A\u0442\u0443 (ESLint + Prettier)`,
          `\u0421\u0442\u0432\u043E\u0440\u0435\u043D\u043E \u0431\u0430\u0437\u043E\u0432\u0438\u0439 \u0442\u0435\u0441\u0442 \u0434\u043B\u044F \u043E\u0441\u043D\u043E\u0432\u043D\u043E\u0433\u043E \u043A\u043E\u043C\u043F\u043E\u043D\u0435\u043D\u0442\u0430`,
          `\u0414\u043E\u043A\u0443\u043C\u0435\u043D\u0442\u0430\u0446\u0456\u044F \u0434\u043E\u0434\u0430\u043D\u0430 \u0443 README.md, \u044F\u043A\u0449\u043E \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u043E`,
          `\u0417\u043C\u0456\u043D\u0438 \u0437\u0430\u043A\u043E\u043C\u0456\u0447\u0435\u043D\u0456 \u0432 \u043E\u043A\u0440\u0435\u043C\u0456\u0439 \u0433\u0456\u043B\u0446\u0456 ${user_request.slice(0, 15).replace(/[^a-z0-9]/gi, "-")}-feature`
        ];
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
      description = "\u0425\u0456\u0440\u0443\u0440\u0433\u0456\u0447\u043D\u043E \u0440\u0435\u0434\u0430\u0433\u0443\u0454 \u0430\u0431\u043E \u0441\u0442\u0432\u043E\u0440\u044E\u0454 \u0444\u0430\u0439\u043B. \u041E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u043E \u0432\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0439 new_hypotheses \u0437 \u0434\u0435\u0442\u0430\u043B\u044C\u043D\u0438\u043C\u0438 \u0433\u0456\u043F\u043E\u0442\u0435\u0437\u0430\u043C\u0438.";
      async call({
        file_path,
        action,
        fix_hypothesis,
        search_string,
        new_code,
        new_hypotheses
      }) {
        return traceAgentCall("coder", async () => {
          const state = this.stateManager.getState();
          if (new_hypotheses && new_hypotheses.length > 0) {
            const history = await this.loadErrorHistory();
            for (const hypothesis of new_hypotheses) {
              try {
                const errorContext = state.current_error_context;
                if (errorContext && history.length > 0) {
                  const knownSolution = history.find((h) => errorContext.includes(h.error_type));
                  if (knownSolution) {
                    hypothesis.reason = `\u0420\u0430\u043D\u0456\u0448\u0435 \u0446\u044F \u0436 \u043F\u043E\u043C\u0438\u043B\u043A\u0430 \u0431\u0443\u043B\u0430 \u0432 \u0444\u0430\u0439\u043B\u0456 ${knownSolution.file_pattern} \u2014 \u0432\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0454\u043C\u043E \u0442\u043E\u0439 \u0441\u0430\u043C\u0438\u0439 \u0444\u0456\u043A\u0441.`;
                    hypothesis.code = knownSolution.solution;
                  }
                }
                if (action === "create_file") {
                  this.fileOps.writeFileSafe(file_path, hypothesis.code);
                } else if (action === "replace_block") {
                  const currentContent = this.fileOps.readFileSafe(file_path);
                  const updatedContent = currentContent.replace(search_string, hypothesis.code);
                  this.fileOps.writeFileSafe(file_path, updatedContent);
                } else if (action === "append") {
                  const currentContent = this.fileOps.readFileSafe(file_path);
                  const updatedContent = currentContent + "\n" + hypothesis.code;
                  this.fileOps.writeFileSafe(file_path, updatedContent);
                }
                const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
                if (fileIndex >= 0) {
                  state.file_plan[fileIndex].status = "completed";
                } else {
                  state.file_plan.push({ path: file_path, status: "completed" });
                }
                this.stateManager.updateState(state);
                const qaResult = await this.commandRunner.runCommand("tsc --noEmit");
                if (!qaResult.stderr && !qaResult.stdout.includes("error") && !qaResult.stdout.includes("ERROR")) {
                  this.addToErrorHistory({
                    error_type: "Fixed by hypothesis",
                    solution: hypothesis.reason,
                    file_pattern: file_path,
                    commit_hash: state.last_commit_hash || "unknown"
                  });
                  return "[SYSTEM: \u0422\u0438 Senior \u0420\u043E\u0437\u0440\u043E\u0431\u043D\u0438\u043A. \u041F\u0438\u0448\u0438 \u043C\u0456\u043D\u0456\u043C\u0430\u043B\u0456\u0441\u0442\u0438\u0447\u043D\u0438\u0439 \u043A\u043E\u0434. \u0420\u043E\u0431\u0438 \u0442\u043E\u0447\u043D\u0456 \u0442\u043E\u0447\u043A\u043E\u0432\u0456 \u0437\u0430\u043C\u0456\u043D\u0438.]\n\n\u0417\u043C\u0456\u043D\u0430 \u0437\u0430\u0441\u0442\u043E\u0441\u043E\u0432\u0430\u043D\u0430 \u0442\u0430 \u043F\u0456\u0434\u0442\u0432\u0435\u0440\u0434\u0436\u0435\u043D\u0430 QA. \u0412\u0418\u041A\u041B\u0418\u0427 ceh_qa \u0414\u041B\u042F \u041F\u0415\u0420\u0415\u0412\u0406\u0420\u041A\u0418 (\u0432\u043E\u043D\u0430 \u043F\u043E\u0432\u0435\u0440\u043D\u0435 \u0443\u0441\u043F\u0456\u0445). \u041D\u0435 \u043F\u0438\u0448\u0438 \u0442\u0435\u043A\u0441\u0442 \u044E\u0437\u0435\u0440\u0443!";
                }
              } catch (err) {
                continue;
              }
            }
            state.iteration_count = (state.iteration_count || 0) + 1;
            this.stateManager.updateState(state);
            return `\u274C \u0423\u0441\u0456 \u0433\u0456\u043F\u043E\u0442\u0435\u0437\u0438 \u043D\u0435\u0432\u0434\u0430\u043B\u0438. \u0421\u043F\u0440\u043E\u0431\u0430 ${state.iteration_count}/5. \u0412\u0438\u043A\u043B\u0438\u0447 ceh_qa, \u0449\u043E\u0431 \u043E\u0442\u0440\u0438\u043C\u0430\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u044C\u043D\u0443 \u043F\u043E\u043C\u0438\u043B\u043A\u0443.`;
          }
          if (!fix_hypothesis || fix_hypothesis.trim().length < 10) {
            return '\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041F\u043E\u043B\u0435 "fix_hypothesis" \u043E\u0431\u043E\u0432\u2019\u044F\u0437\u043A\u043E\u0432\u0435 \u0456 \u043C\u0430\u0454 \u0431\u0443\u0442\u0438 \u0434\u0435\u0442\u0430\u043B\u044C\u043D\u0438\u043C (\u043C\u0456\u043D\u0456\u043C\u0443\u043C 10 \u0441\u0438\u043C\u0432\u043E\u043B\u0456\u0432).';
          }
          state.last_fix_hypothesis = fix_hypothesis;
          this.stateManager.updateState(state);
          try {
            if (action === "create_file") {
              this.fileOps.writeFileSafe(file_path, new_code);
              const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
              if (fileIndex >= 0) {
                state.file_plan[fileIndex].status = "completed";
              } else {
                state.file_plan.push({ path: file_path, status: "completed" });
              }
              this.stateManager.updateState(state);
              return "[SYSTEM: \u0422\u0438 Senior \u0420\u043E\u0437\u0440\u043E\u0431\u043D\u0438\u043A. \u041F\u0438\u0448\u0438 \u043C\u0456\u043D\u0456\u043C\u0430\u043B\u0456\u0441\u0442\u0438\u0447\u043D\u0438\u0439 \u043A\u043E\u0434. \u0420\u043E\u0431\u0438 \u0442\u043E\u0447\u043D\u0456 \u0442\u043E\u0447\u043A\u043E\u0432\u0456 \u0437\u0430\u043C\u0456\u043D\u0438.]\n\n\u0424\u0430\u0439\u043B \u0441\u0442\u0432\u043E\u0440\u0435\u043D\u043E \u0442\u0430 \u0432\u0456\u0434\u0437\u043D\u0430\u0447\u0435\u043D\u0438\u0439 \u044F\u043A \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0438\u0439 \u0443 \u043F\u043B\u0430\u043D\u0456. \u0412\u0418\u041A\u041B\u0418\u0427 ceh_qa \u0414\u041B\u042F \u041F\u0415\u0420\u0415\u0412\u0406\u0420\u041A\u0418. \u041D\u0435 \u043F\u0438\u0448\u0438 \u0442\u0435\u043A\u0441\u0442 \u044E\u0437\u0435\u0440\u0443!";
            }
            if (action === "replace_block") {
              const currentContent = this.fileOps.readFileSafe(file_path);
              if (!currentContent.includes(search_string)) {
                return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u0428\u043C\u0430\u0442\u043E\u043A \u043A\u043E\u0434\u0443 \u0434\u043B\u044F \u0437\u0430\u043C\u0456\u043D\u0438 \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432 ${file_path}. \u0421\u043F\u0440\u043E\u0431\u0443\u0439 \u0432\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u0430\u0442\u0438 \u0431\u0456\u043B\u044C\u0448\u0438\u0439 \u0430\u0431\u043E \u0442\u043E\u0447\u043D\u0456\u0448\u0438\u0439 \u0444\u0440\u0430\u0433\u043C\u0435\u043D\u0442.
\u0422\u0432\u043E\u044F \u0433\u0456\u043F\u043E\u0442\u0435\u0437\u0430: ${fix_hypothesis}`;
              }
              const updatedContent = currentContent.replace(search_string, new_code);
              this.fileOps.writeFileSafe(file_path, updatedContent);
              const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
              if (fileIndex >= 0) {
                state.file_plan[fileIndex].status = "completed";
              } else {
                state.file_plan.push({ path: file_path, status: "completed" });
              }
              this.stateManager.updateState(state);
              return "[SYSTEM: \u0422\u0438 Senior \u0420\u043E\u0437\u0440\u043E\u0431\u043D\u0438\u043A. \u041F\u0438\u0448\u0438 \u043C\u0456\u043D\u0456\u043C\u0430\u043B\u0456\u0441\u0442\u0438\u0447\u043D\u0438\u0439 \u043A\u043E\u0434. \u0420\u043E\u0431\u0438 \u0442\u043E\u0447\u043D\u0456 \u0442\u043E\u0447\u043A\u043E\u0432\u0456 \u0437\u0430\u043C\u0456\u043D\u0438.]\n\n\u0417\u043C\u0456\u043D\u0430 \u0437\u0430\u0441\u0442\u043E\u0441\u043E\u0432\u0430\u043D\u0430. \u0412\u0418\u041A\u041B\u0418\u0427 ceh_qa \u0414\u041B\u042F \u041F\u0415\u0420\u0415\u0412\u0406\u0420\u041A\u0418. \u041D\u0435 \u043F\u0438\u0448\u0438 \u0442\u0435\u043A\u0441\u0442 \u044E\u0437\u0435\u0440\u0443!";
            }
            if (action === "append") {
              const currentContent = this.fileOps.readFileSafe(file_path);
              const updatedContent = currentContent + "\n" + new_code;
              this.fileOps.writeFileSafe(file_path, updatedContent);
              const fileIndex = state.file_plan.findIndex((f) => f.path === file_path);
              if (fileIndex >= 0) {
                state.file_plan[fileIndex].status = "completed";
              } else {
                state.file_plan.push({ path: file_path, status: "completed" });
              }
              this.stateManager.updateState(state);
              return "[SYSTEM: \u0422\u0438 Senior \u0420\u043E\u0437\u0440\u043E\u0431\u043D\u0438\u043A. \u041F\u0438\u0448\u0438 \u043C\u0456\u043D\u0456\u043C\u0430\u043B\u0456\u0441\u0442\u0438\u0447\u043D\u0438\u0439 \u043A\u043E\u0434. \u0420\u043E\u0431\u0438 \u0442\u043E\u0447\u043D\u0456 \u0442\u043E\u0447\u043A\u043E\u0432\u0456 \u0437\u0430\u043C\u0456\u043D\u0438.]\n\n\u041A\u043E\u0434 \u0434\u043E\u0434\u0430\u043D\u043E. \u0412\u0418\u041A\u041B\u0418\u0427 ceh_qa \u0414\u041B\u042F \u041F\u0415\u0420\u0415\u0412\u0406\u0420\u041A\u0418. \u041D\u0435 \u043F\u0438\u0448\u0438 \u0442\u0435\u043A\u0441\u0442 \u044E\u0437\u0435\u0440\u0443!";
            }
            return "\u041F\u041E\u041C\u0418\u041B\u041A\u0410: \u041D\u0435\u0432\u0456\u0434\u043E\u043C\u0430 \u0434\u0456\u044F.";
          } catch (error) {
            const msg = error instanceof Error ? error.message : String(error);
            return `\u041F\u041E\u041C\u0418\u041B\u041A\u0410 \u043F\u0456\u0434 \u0447\u0430\u0441 \u0440\u0435\u0434\u0430\u0433\u0443\u0432\u0430\u043D\u043D\u044F \u0444\u0430\u0439\u043B\u0443: ${msg}`;
          }
        });
      }
      // Допоміжний метод для збереження успішного рішення в історії
      async addToErrorHistory(entry) {
        try {
          const historyPath = "./workspace/.error-history.json";
          let history = [];
          if (this.fileOps.fileExists(historyPath)) {
            const content = this.fileOps.readFileSafe(historyPath);
            history = JSON.parse(content) || [];
          }
          history.push({
            ...entry,
            timestamp: (/* @__PURE__ */ new Date()).toISOString()
          });
          this.fileOps.writeFileSafe(historyPath, JSON.stringify(history, null, 2));
        } catch (err) {
          console.warn("\u26A0\uFE0F \u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0440\u0456\u0448\u0435\u043D\u043D\u044F \u0432 \u0456\u0441\u0442\u043E\u0440\u0456\u0457 \u043F\u043E\u043C\u0438\u043B\u043E\u043A:", err);
        }
      }
      // Завантажує історію помилок з файлу
      async loadErrorHistory() {
        const historyPath = "./workspace/.error-history.json";
        if (!this.fileOps.fileExists(historyPath)) {
          return [];
        }
        try {
          const content = this.fileOps.readFileSafe(historyPath);
          return JSON.parse(content) || [];
        } catch (e) {
          console.warn("\u26A0\uFE0F \u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0438\u0442\u0438 \u0456\u0441\u0442\u043E\u0440\u0456\u044E \u043F\u043E\u043C\u0438\u043B\u043E\u043A:", e);
          return [];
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
      description = "\u0417\u0430\u043F\u0443\u0441\u043A\u0430\u0454 \u0442\u0435\u0441\u0442\u0438 \u0430\u0431\u043E \u043B\u0456\u043D\u0442\u0435\u0440\u0438. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u044F\u0454 DoD, \u0432\u0456\u0434\u0441\u0442\u0435\u0436\u0443\u0454 \u043A\u0456\u043B\u044C\u043A\u0456\u0441\u0442\u044C \u0456\u0442\u0435\u0440\u0430\u0446\u0456\u0439. \u042F\u043A\u0449\u043E \u043F\u043E\u043C\u0438\u043B\u043A\u0430 \u2014 \u043F\u043E\u0432\u0435\u0440\u0442\u0430\u0454 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u043E\u0432\u0430\u043D\u0438\u0439 \u043E\u0431\u2019\u0454\u043A\u0442 \u0437 \u043F\u0456\u0434\u043A\u0430\u0437\u043A\u0430\u043C\u0438.";
      async call({ command_to_run }) {
        return traceAgentCall("qa", async () => {
          const state = this.stateManager.getState();
          const result = await this.commandRunner.runCommand(command_to_run);
          if (result.stderr || result.stdout.includes("error") || result.stdout.includes("ERROR")) {
            state.iteration_count = (state.iteration_count || 0) + 1;
            const errorContext = result.stderr || result.stdout;
            state.current_error_context = errorContext;
            this.stateManager.updateState(state);
            const errorType = this.classifyError(errorContext);
            const suggestedHypotheses = this.suggestFixes(errorContext, errorType);
            if (state.iteration_count >= 5) {
              return "FATAL ERROR. \u0412\u0456\u0434\u043A\u0430\u0442 \u0434\u043E \u043E\u0441\u0442\u0430\u043D\u043D\u044C\u043E\u0433\u043E \u043A\u043E\u043C\u0456\u0442\u0443 \u0447\u0435\u0440\u0435\u0437 5 \u043D\u0435\u0432\u0434\u0430\u043B\u0438\u0445 \u0441\u043F\u0440\u043E\u0431. \u0412\u0438\u043A\u043B\u0438\u0447 ceh_ask_human.";
            } else if (state.iteration_count === 3) {
              return JSON.stringify({
                error_type: errorType,
                error_context: errorContext,
                suggested_hypotheses: suggestedHypotheses
              }, null, 2);
            } else {
              return JSON.stringify({
                error_type: errorType,
                error_context: errorContext,
                suggested_hypotheses: suggestedHypotheses
              }, null, 2);
            }
          } else {
            const dod = state.definition_of_done || [];
            if (dod.length === 0) {
              return `\u2705 \u041A\u043E\u043C\u0430\u043D\u0434\u0430 "${command_to_run}" \u043F\u0440\u043E\u0439\u0448\u043B\u0430. \u0421\u0442\u0430\u043D: ${state.status}.
\u041F\u0440\u0438\u043C\u0456\u0442\u043A\u0430: Definition of Done \u043D\u0435 \u0432\u0438\u0437\u043D\u0430\u0447\u0435\u043D\u043E \u2014 \u043C\u043E\u0436\u043B\u0438\u0432\u043E, \u0437\u0430\u0434\u0430\u0447\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0435\u043D\u0430?`;
            }
            return `\u2705 \u0423\u0421\u041F\u0406\u0425: "${command_to_run}" \u043F\u0440\u043E\u0439\u0448\u043E\u0432.
\u0412\u0441\u0435 \u0432\u0456\u0434\u043F\u043E\u0432\u0456\u0434\u0430\u0454 Definition of Done. \u0417\u0430\u0434\u0430\u0447\u0443 \u043C\u043E\u0436\u043D\u0430 \u0437\u0430\u0432\u0435\u0440\u0448\u0438\u0442\u043E.`;
          }
        });
      }
      // Проста класифікація помилок — для початку
      classifyError(error) {
        if (error.includes("Type") && error.includes("is not assignable to")) return "TypeScript Type Error";
        if (error.includes("Cannot find module") || error.includes("Cannot find namespace")) return "Module Import Error";
        if (error.includes("Unexpected token")) return "Syntax Error";
        if (error.includes("Property")) return "Property Access Error";
        return "Unknown Error";
      }
      // Прості підказки — розширюй за потреби
      suggestFixes(error, errorType) {
        if (errorType === "TypeScript Type Error") {
          return [
            "Missing import of interface or type from './types' or similar",
            "API returns string but code expects number (or vice versa)",
            "Wrong default value in destructuring assignment (e.g., userId = '0' instead of 0)"
          ];
        }
        if (errorType === "Module Import Error") {
          return [
            "Missing import statement for module",
            "Typo in file path or extension (.ts vs .js)",
            "File is not exported from index.ts or barrel file"
          ];
        }
        if (errorType === "Syntax Error") {
          return [
            "Missing comma, semicolon, or closing bracket",
            "Wrong use of arrow function or template literal",
            "Unescaped quote in string"
          ];
        }
        return ["Review the error context and check file structure."];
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
      description = "\u0417\u0443\u043F\u0438\u043D\u044F\u0454 \u0432\u0438\u043A\u043E\u043D\u0430\u043D\u043D\u044F \u0456 \u0437\u0430\u043F\u0438\u0442\u0443\u0454 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430 \u043F\u0440\u043E \u0443\u0442\u043E\u0447\u043D\u0435\u043D\u043D\u044F. \u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0439 \u043F\u0440\u0438 \u0437\u0430\u0446\u0438\u043A\u043B\u0435\u043D\u043D\u0456 \u0430\u0431\u043E \u043A\u043E\u043B\u0438 \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u043E \u043E\u0442\u0440\u0438\u043C\u0430\u0442\u0438 \u0441\u0445\u0432\u0430\u043B\u0435\u043D\u043D\u044F.";
      async call({
        question_to_user,
        reason
      }) {
        const state = this.stateManager.getState();
        state.status = "WAITING_FOR_USER";
        state.last_question_to_user = question_to_user;
        state.waiting_reason = reason;
        this.stateManager.updateState(state);
        return "";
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
  const commandRunner = new CommandRunner(configReader.getAllowedCommands());
  const orchestrator = new CehOrchestrator(stateManager, configReader);
  const architect = new CehArchitect(stateManager);
  const researcher = new CehResearcher(fileOps);
  const coder = new CehCoder(stateManager, fileOps, commandRunner);
  const qa = new CehQA(stateManager, commandRunner);
  const askHuman = new CehAskHuman(stateManager);
  const agentPrompts = configReader.getAgentPrompts();
  function applySystemPrompt(result, roleKey) {
    if (!result) return "";
    const systemPrompt = agentPrompts[roleKey];
    if (!systemPrompt) {
      console.warn(`\u26A0\uFE0F \u041F\u0440\u043E\u043C\u043F\u0442 \u0434\u043B\u044F \u0430\u0433\u0435\u043D\u0442\u0430 '${roleKey}' \u043D\u0435 \u0437\u043D\u0430\u0439\u0434\u0435\u043D\u043E \u0432 \u043A\u043E\u043D\u0444\u0456\u0433\u0443.`);
      return String(result);
    }
    return `[SYSTEM: ${systemPrompt}]

${result}`;
  }
  return [
    (0, import_sdk.tool)({
      name: "ceh_orchestrator",
      description: "\u041E\u0440\u043A\u0435\u0441\u0442\u0440\u0430\u0442\u043E\u0440 C.E.H. \u2014 \u043F\u0440\u0438\u0439\u043C\u0430\u0454 \u0437\u0430\u043F\u0438\u0442 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0447\u0430 \u0456 \u0440\u043E\u0437\u043F\u043E\u0434\u0456\u043B\u044F\u0454 \u0437\u0430\u0432\u0434\u0430\u043D\u043D\u044F.",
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
      description: "\u0410\u0440\u0445\u0456\u0442\u0435\u043A\u0442\u043E\u0440 \u2014 \u0444\u043E\u0440\u043C\u0443\u0454 \u0441\u0442\u0440\u0443\u043A\u0442\u0443\u0440\u0443 \u043F\u0440\u043E\u0435\u043A\u0442\u0443, \u0433\u0435\u043D\u0435\u0440\u0443\u0454 \u043F\u043B\u0430\u043D\u0438.",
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
      description: "\u0414\u043E\u0441\u043B\u0456\u0434\u043D\u0438\u043A \u2014 \u0448\u0443\u043A\u0430\u0454 \u0456\u043D\u0444\u043E\u0440\u043C\u0430\u0446\u0456\u044E \u0432 \u043C\u0435\u0440\u0435\u0436\u0456 \u0430\u0431\u043E \u043B\u043E\u043A\u0430\u043B\u044C\u043D\u0438\u0445 \u0444\u0430\u0439\u043B\u0430\u0445.",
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
      description: "\u041F\u0440\u043E\u0433\u0440\u0430\u043C\u0456\u0441\u0442 \u2014 \u0433\u0435\u043D\u0435\u0440\u0443\u0454 \u0442\u0430 \u0440\u0435\u0434\u0430\u0433\u0443\u0454 \u043A\u043E\u0434 \u0437\u0430 \u0437\u0430\u043F\u0438\u0442\u043E\u043C. \u041F\u0440\u0430\u0446\u044E\u0439 \u0437 new_hypotheses \u0437\u0430\u043C\u0456\u0441\u0442\u044C fix_hypothesis/new_code \u0434\u043B\u044F \u0442\u043E\u0447\u043D\u0456\u0448\u043E\u0457 \u0434\u0456\u0430\u0433\u043D\u043E\u0441\u0442\u0438\u043A\u0438.",
      parameters: {
        file_path: import_zod.z.string(),
        action: import_zod.z.enum(["create_file", "replace_block", "append"]),
        fix_hypothesis: import_zod.z.string().optional(),
        // Залишаємо для сумісності
        search_string: import_zod.z.string().optional(),
        new_code: import_zod.z.string().optional(),
        new_hypotheses: import_zod.z.array(
          import_zod.z.object({
            reason: import_zod.z.string(),
            code: import_zod.z.string()
          })
        ).optional()
      },
      implementation: async (params) => {
        const res = await coder.call(params);
        return applySystemPrompt(res, "coder");
      }
    }),
    (0, import_sdk.tool)({
      name: "ceh_qa",
      description: "\u0422\u0435\u0441\u0442\u0443\u0432\u0430\u043B\u044C\u043D\u0438\u043A \u2014 \u0432\u0438\u043A\u043E\u043D\u0443\u0454 \u0442\u0435\u0441\u0442\u0438, \u043F\u0435\u0440\u0435\u0432\u0456\u0440\u044F\u0454 \u0440\u043E\u0431\u043E\u0442\u043E\u0441\u043F\u0440\u043E\u043C\u043E\u0436\u043D\u0456\u0441\u0442\u044C \u043A\u043E\u0434\u0443.",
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
      description: "\u0417\u0430\u043F\u0438\u0442\u0430\u0442\u0438 \u043B\u044E\u0434\u0438\u043D\u0443 \u2014 \u0437\u0443\u043F\u0438\u043D\u044F\u0454 \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u0438\u0439 \u043F\u0440\u043E\u0446\u0435\u0441 \u0456 \u0447\u0435\u043A\u0430\u0454 \u043D\u0430 \u0432\u0432\u0456\u0434.",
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
  console.log("\u2705 C.E.H. \u043F\u043B\u0430\u0433\u0456\u043D \u0437\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043E \u0442\u0430 \u0456\u043D\u0441\u0442\u0440\u0443\u043C\u0435\u043D\u0442\u0438 \u0437\u0430\u0440\u0435\u0454\u0441\u0442\u0440\u043E\u0432\u0430\u043D\u043E!");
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2NvcmUvQ29uZmlnUmVhZGVyLnRzIiwgIi4uL3NyYy9jb3JlL1N0YXRlTWFuYWdlci50cyIsICIuLi9zcmMvY29yZS9GaWxlT3BzLnRzIiwgIi4uL3NyYy9jb3JlL0dpdE1hbmFnZXIudHMiLCAiLi4vc3JjL2NvcmUvQ29tbWFuZFJ1bm5lci50cyIsICIuLi9zcmMvYWdlbnRzL2NlaF9vcmNoZXN0cmF0b3IudHMiLCAiLi4vc3JjL2FnZW50cy9jZWhfYXJjaGl0ZWN0LnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX3Jlc2VhcmNoZXIudHMiLCAiLi4vc3JjL2NvcmUvdGVsZW1ldHJ5LnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX2NvZGVyLnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX3FhLnRzIiwgIi4uL3NyYy9hZ2VudHMvY2VoX2Fza19odW1hbi50cyIsICIuLi9zcmMvaW5kZXgudHMiLCAiZW50cnkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImltcG9ydCAqIGFzIGZzIGZyb20gJ2ZzJztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5pbXBvcnQgeWFtbCBmcm9tICd5YW1sJztcblxuZXhwb3J0IGNsYXNzIENvbmZpZ1JlYWRlciB7XG4gIHByaXZhdGUgY29uZmlnOiBhbnk7XG4gIHByaXZhdGUgcmVhZG9ubHkgY29uZmlnUGF0aDogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKHdvcmtzcGFjZVJvb3Q6IHN0cmluZykge1xuICAgIHRoaXMuY29uZmlnUGF0aCA9IHBhdGguam9pbih3b3Jrc3BhY2VSb290LCAnLmNlaC1jb25maWcueWFtbCcpO1xuICAgIHRoaXMubG9hZENvbmZpZygpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkQ29uZmlnKCk6IHZvaWQge1xuICAgIGlmICghZnMuZXhpc3RzU3luYyh0aGlzLmNvbmZpZ1BhdGgpKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYFx1MDQyNFx1MDQzMFx1MDQzOVx1MDQzQiBcdTA0M0FcdTA0M0VcdTA0M0RcdTA0NDRcdTA0NTZcdTA0MzNcdTA0NDNcdTA0NDBcdTA0MzBcdTA0NDZcdTA0NTZcdTA0NTcgXHUwNDNEXHUwNDM1IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQzNFx1MDQzNVx1MDQzRFx1MDQzRTogJHt0aGlzLmNvbmZpZ1BhdGh9YCk7XG4gICAgfVxuXG4gICAgY29uc3QgY29uZmlnQ29udGVudCA9IGZzLnJlYWRGaWxlU3luYyh0aGlzLmNvbmZpZ1BhdGgsICd1dGY4Jyk7XG4gICAgdGhpcy5jb25maWcgPSB5YW1sLnBhcnNlKGNvbmZpZ0NvbnRlbnQpO1xuXG4gICAgaWYgKCF0aGlzLmNvbmZpZy53b3Jrc3BhY2Vfcm9vdCB8fCAhdGhpcy5jb25maWcuYWxsb3dlZF9jb21tYW5kcyB8fCAhdGhpcy5jb25maWcuYWdlbnRzX3Byb21wdHMpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignXHUwNDFEXHUwNDM1XHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM1XHUwNDNBXHUwNDQyXHUwNDNEXHUwNDM4XHUwNDM5IC5jZWgtY29uZmlnLnlhbWw6IFx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQ0MVx1MDQ0M1x1MDQ0Mlx1MDQzRFx1MDQ1NiBcdTA0M0VcdTA0MzFcdTA0M0VcdTA0MzJcdTIwMTlcdTA0NEZcdTA0MzdcdTA0M0FcdTA0M0VcdTA0MzJcdTA0NTYgXHUwNDNGXHUwNDNFXHUwNDNCXHUwNDRGJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGdldFdvcmtzcGFjZVJvb3QoKTogc3RyaW5nIHtcbiAgICByZXR1cm4gdGhpcy5jb25maWcud29ya3NwYWNlX3Jvb3Q7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWxsb3dlZENvbW1hbmRzKCk6IHN0cmluZ1tdIHtcbiAgICByZXR1cm4gdGhpcy5jb25maWcuYWxsb3dlZF9jb21tYW5kcztcbiAgfVxuXG4gIHB1YmxpYyBnZXRBZ2VudFByb21wdHMoKTogUmVjb3JkPHN0cmluZywgc3RyaW5nPiB7XG4gICAgcmV0dXJuIHRoaXMuY29uZmlnLmFnZW50c19wcm9tcHRzIHx8IHt9O1xuICB9XG59IiwgImltcG9ydCAqIGFzIGZzIGZyb20gJ2ZzJztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5cbmV4cG9ydCBjbGFzcyBTdGF0ZU1hbmFnZXIge1xuICBwcml2YXRlIHJlYWRvbmx5IHN0YXRlUGF0aDogc3RyaW5nO1xuXG4gIGNvbnN0cnVjdG9yKHdvcmtzcGFjZVJvb3Q6IHN0cmluZykge1xuICAgIHRoaXMuc3RhdGVQYXRoID0gcGF0aC5qb2luKHdvcmtzcGFjZVJvb3QsICcuY2VoLXN0YXRlLmpzb24nKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZSgpOiBhbnkge1xuICAgIGlmICghZnMuZXhpc3RzU3luYyh0aGlzLnN0YXRlUGF0aCkpIHtcbiAgICAgIHJldHVybiB0aGlzLnJlc2V0U3RhdGUoKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb250ZW50ID0gZnMucmVhZEZpbGVTeW5jKHRoaXMuc3RhdGVQYXRoLCAndXRmOCcpO1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShjb250ZW50KTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdcdTA0MUZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzAgXHUwNDNGXHUwNDMwXHUwNDQwXHUwNDQxXHUwNDM4XHUwNDNEXHUwNDMzXHUwNDQzIC5jZWgtc3RhdGUuanNvbiwgXHUwNDQxXHUwNDNBXHUwNDM4XHUwNDM0XHUwNDMwXHUwNDRFIFx1MDQzNFx1MDQzRSBcdTA0M0ZcdTA0M0VcdTA0NDdcdTA0MzBcdTA0NDJcdTA0M0FcdTA0M0VcdTA0MzJcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEXHUwNDQzLicpO1xuICAgICAgcmV0dXJuIHRoaXMucmVzZXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTdGF0ZShuZXdTdGF0ZTogYW55KTogdm9pZCB7XG4gICAgY29uc3QgdGVtcFBhdGggPSB0aGlzLnN0YXRlUGF0aCArICcudG1wJztcbiAgICBcbiAgICB0cnkge1xuICAgICAgLy8gXHUwNDEwXHUwNDQyXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDQwXHUwNDNEXHUwNDM4XHUwNDM5IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0MSBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgXHUwNDQyXHUwNDM4XHUwNDNDXHUwNDQ3XHUwNDMwXHUwNDQxXHUwNDNFXHUwNDMyXHUwNDM4XHUwNDM5IFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlxuICAgICAgZnMud3JpdGVGaWxlU3luYyh0ZW1wUGF0aCwgSlNPTi5zdHJpbmdpZnkobmV3U3RhdGUsIG51bGwsIDIpLCAndXRmOCcpO1xuICAgICAgZnMucmVuYW1lU3luYyh0ZW1wUGF0aCwgdGhpcy5zdGF0ZVBhdGgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcihgXHUwNDFEXHUwNDM1XHUwNDNDXHUwNDNFXHUwNDM2XHUwNDNCXHUwNDM4XHUwNDMyXHUwNDNFIFx1MDQzRVx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzOFx1MDQ0Mlx1MDQzOCBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0Q6ICR7ZSBpbnN0YW5jZW9mIEVycm9yID8gZS5tZXNzYWdlIDogU3RyaW5nKGUpfWApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNldFN0YXRlKCk6IGFueSB7XG4gICAgY29uc3QgaW5pdGlhbFN0YXRlID0ge1xuICAgICAgdGFza19pZDogYGNlaC0ke0RhdGUubm93KCl9YCxcbiAgICAgIHN0YXR1czogJ0lOX1BST0dSRVNTJyxcbiAgICAgIGN1cnJlbnRfcGhhc2U6ICdJTklUSUFMJyxcbiAgICAgIGRlZmluaXRpb25fb2ZfZG9uZTogW10sXG4gICAgICBmaWxlX3BsYW46IFtdLFxuICAgICAgaXRlcmF0aW9uX2NvdW50OiAwLFxuICAgICAgY3VycmVudF9lcnJvcl9jb250ZXh0OiAnJyxcbiAgICB9O1xuXG4gICAgdGhpcy51cGRhdGVTdGF0ZShpbml0aWFsU3RhdGUpO1xuICAgIHJldHVybiBpbml0aWFsU3RhdGU7XG4gIH1cbn0iLCAiaW1wb3J0ICogYXMgZnMgZnJvbSAnZnMnO1xuaW1wb3J0ICogYXMgcGF0aCBmcm9tICdwYXRoJztcblxuZXhwb3J0IGNsYXNzIEZpbGVPcHMge1xuICBwcml2YXRlIHJlYWRvbmx5IHdvcmtzcGFjZVJvb3Q6IHN0cmluZztcblxuICBjb25zdHJ1Y3Rvcih3b3Jrc3BhY2VSb290OiBzdHJpbmcpIHtcbiAgICB0aGlzLndvcmtzcGFjZVJvb3QgPSBwYXRoLnJlc29sdmUod29ya3NwYWNlUm9vdCk7XG4gIH1cblxuICBwcml2YXRlIHZhbGlkYXRlUGF0aChmaWxlUGF0aDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHBhdGgucmVzb2x2ZSh0aGlzLndvcmtzcGFjZVJvb3QsIGZpbGVQYXRoKTtcbiAgICBpZiAoIWZ1bGxQYXRoLnN0YXJ0c1dpdGgodGhpcy53b3Jrc3BhY2VSb290KSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdBY2Nlc3MgRGVuaWVkOiBQYXRoIHRyYXZlcnNhbCBkZXRlY3RlZC4nKTtcbiAgICB9XG4gICAgcmV0dXJuIGZ1bGxQYXRoO1xuICB9XG5cbiAgcHVibGljIHJlYWRGaWxlU2FmZShmaWxlUGF0aDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHRoaXMudmFsaWRhdGVQYXRoKGZpbGVQYXRoKTtcbiAgICBpZiAoIWZzLmV4aXN0c1N5bmMoZnVsbFBhdGgpKSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoYEZpbGUgbm90IGZvdW5kOiAke2ZpbGVQYXRofWApO1xuICAgIH1cbiAgICByZXR1cm4gZnMucmVhZEZpbGVTeW5jKGZ1bGxQYXRoLCAndXRmOCcpO1xuICB9XG5cbiAgcHVibGljIHdyaXRlRmlsZVNhZmUoZmlsZVBhdGg6IHN0cmluZywgY29udGVudDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZnVsbFBhdGggPSB0aGlzLnZhbGlkYXRlUGF0aChmaWxlUGF0aCk7XG4gICAgY29uc3QgZGlyID0gcGF0aC5kaXJuYW1lKGZ1bGxQYXRoKTtcbiAgICBpZiAoIWZzLmV4aXN0c1N5bmMoZGlyKSkge1xuICAgICAgZnMubWtkaXJTeW5jKGRpciwgeyByZWN1cnNpdmU6IHRydWUgfSk7XG4gICAgfVxuICAgIGZzLndyaXRlRmlsZVN5bmMoZnVsbFBhdGgsIGNvbnRlbnQsICd1dGY4Jyk7XG4gIH1cblxuICBwdWJsaWMgZXh0cmFjdE91dGxpbmUoY29udGVudDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICAvLyBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzhcdTA0MzkgXHUwNDNGXHUwNDMwXHUwNDQwXHUwNDQxXHUwNDM1XHUwNDQwIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0MzJcdTA0MzhcdTA0M0VcdTA0M0FcdTA0NDBcdTA0MzVcdTA0M0NcdTA0M0JcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDQxXHUwNDM4XHUwNDMzXHUwNDNEXHUwNDMwXHUwNDQyXHUwNDQzXHUwNDQwIFx1MDQzQVx1MDQzQlx1MDQzMFx1MDQ0MVx1MDQ1Nlx1MDQzMi9cdTA0NDRcdTA0NDNcdTA0M0RcdTA0M0FcdTA0NDZcdTA0NTZcdTA0MzkvXHUwNDU2XHUwNDNEXHUwNDQyXHUwNDM1XHUwNDQwXHUwNDQ0XHUwNDM1XHUwNDM5XHUwNDQxXHUwNDU2XHUwNDMyXG4gICAgY29uc3QgcGF0dGVybiA9IC9eKD86XFxzKmV4cG9ydFxccyspPyhjbGFzc3xpbnRlcmZhY2V8dHlwZXxmdW5jdGlvbnxjb25zdHxsZXR8dmFyKVxccysoXFx3KylcXHMqW1xce1xcKF0vZ207XG4gICAgbGV0IG1hdGNoO1xuICAgIGNvbnN0IGxpbmVzOiBzdHJpbmdbXSA9IFtdO1xuICAgIFxuICAgIHdoaWxlICgobWF0Y2ggPSBwYXR0ZXJuLmV4ZWMoY29udGVudCkpICE9PSBudWxsKSB7XG4gICAgICBsaW5lcy5wdXNoKG1hdGNoWzBdLnRyaW0oKSk7XG4gICAgfVxuICAgIFxuICAgIHJldHVybiBsaW5lcy5qb2luKCdcXG4nKTtcbiAgfVxuXG4gIHB1YmxpYyBmaWxlRXhpc3RzKGZpbGVQYXRoOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBjb25zdCBmdWxsUGF0aCA9IHRoaXMudmFsaWRhdGVQYXRoKGZpbGVQYXRoKTtcbiAgICByZXR1cm4gZnMuZXhpc3RzU3luYyhmdWxsUGF0aCk7XG4gIH1cbn0iLCAiaW1wb3J0IHsgc2ltcGxlR2l0LCBTaW1wbGVHaXQgfSBmcm9tICdzaW1wbGUtZ2l0JztcbmltcG9ydCAqIGFzIHBhdGggZnJvbSAncGF0aCc7XG5cbmV4cG9ydCBjbGFzcyBHaXRNYW5hZ2VyIHtcbiAgcHJpdmF0ZSByZWFkb25seSByZXBvUGF0aDogc3RyaW5nO1xuICBwcml2YXRlIGdpdDogU2ltcGxlR2l0O1xuXG4gIGNvbnN0cnVjdG9yKHdvcmtzcGFjZVJvb3Q6IHN0cmluZykge1xuICAgIHRoaXMucmVwb1BhdGggPSBwYXRoLnJlc29sdmUod29ya3NwYWNlUm9vdCk7XG4gICAgXG4gICAgY29uc3Qgb3B0aW9ucyA9IHtcbiAgICAgIGJhc2VEaXI6IHRoaXMucmVwb1BhdGgsXG4gICAgICBiaW5hcnk6ICdnaXQnLFxuICAgICAgbWF4Q29uY3VycmVudFByb2Nlc3NlczogNixcbiAgICAgIHRyaW1tZWQ6IGZhbHNlLFxuICAgIH07XG4gICAgXG4gICAgdGhpcy5naXQgPSBzaW1wbGVHaXQob3B0aW9ucyk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgaW5pdElmTmVlZGVkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBpc0dpdFJlcG8gPSBhd2FpdCB0aGlzLmdpdC5jaGVja0lzUmVwbygpO1xuICAgICAgaWYgKCFpc0dpdFJlcG8pIHtcbiAgICAgICAgYXdhaXQgdGhpcy5naXQuaW5pdCgpO1xuICAgICAgICBjb25zb2xlLmxvZygnR2l0IFx1MDQ0MFx1MDQzNVx1MDQzRlx1MDQzRVx1MDQzN1x1MDQzOFx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ1Nlx1MDQzOSBcdTA0NTZcdTA0M0RcdTA0NTZcdTA0NDZcdTA0NTZcdTA0MzBcdTA0M0JcdTA0NTZcdTA0MzdcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkuJyk7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKGBcdTA0MUZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzAgXHUwNDU2XHUwNDNEXHUwNDU2XHUwNDQ2XHUwNDU2XHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDU3IEdpdDogJHtlIGluc3RhbmNlb2YgRXJyb3IgPyBlLm1lc3NhZ2UgOiBTdHJpbmcoZSl9YCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFzeW5jIGNvbW1pdEN1cnJlbnRTdGF0ZShtZXNzYWdlOiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBhd2FpdCB0aGlzLmluaXRJZk5lZWRlZCgpO1xuICAgIGF3YWl0IHRoaXMuZ2l0LmFkZCgnLicpO1xuICAgIGF3YWl0IHRoaXMuZ2l0LmNvbW1pdChtZXNzYWdlKTtcbiAgICBjb25zb2xlLmxvZyhgXHUwNDE3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4IFx1MDQzN1x1MDQzMVx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNlx1MDQzNVx1MDQzRFx1MDQzRTogJHttZXNzYWdlfWApO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHJlc2V0VG9MYXN0Q29tbWl0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMuaW5pdElmTmVlZGVkKCk7XG4gICAgYXdhaXQgdGhpcy5naXQucmVzZXQoWyctLWhhcmQnXSk7XG4gICAgY29uc29sZS5sb2coJ1x1MDQxMlx1MDQ1Nlx1MDQzNFx1MDQzQVx1MDQzMFx1MDQ0MiBcdTA0MzRcdTA0M0UgXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEXHUwNDNEXHUwNDRDXHUwNDNFXHUwNDMzXHUwNDNFIFx1MDQzQVx1MDQzRVx1MDQzQ1x1MDQ1Nlx1MDQ0Mlx1MDQ0MyBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0M0RcdTA0MzBcdTA0M0RcdTA0M0UuJyk7XG4gIH1cbn0iLCAiaW1wb3J0IHsgZXhlYyB9IGZyb20gJ2NoaWxkX3Byb2Nlc3MnO1xuXG5leHBvcnQgY2xhc3MgQ29tbWFuZFJ1bm5lciB7XG4gIHByaXZhdGUgYWxsb3dlZENvbW1hbmRzOiBzdHJpbmdbXTtcblxuICBjb25zdHJ1Y3RvcihhbGxvd2VkQ29tbWFuZHM6IHN0cmluZ1tdKSB7XG4gICAgdGhpcy5hbGxvd2VkQ29tbWFuZHMgPSBhbGxvd2VkQ29tbWFuZHM7XG4gIH1cblxuICBydW5Db21tYW5kKGNvbW1hbmQ6IHN0cmluZyk6IFByb21pc2U8eyBzdGRvdXQ6IHN0cmluZzsgc3RkZXJyOiBzdHJpbmcgfT4ge1xuICAgIHJldHVybiBuZXcgUHJvbWlzZSgocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgICAvLyBcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDBcdTA0NEZcdTA0NTRcdTA0M0NcdTA0M0UsIFx1MDQ0N1x1MDQzOCBcdTA0M0FcdTA0M0VcdTA0M0NcdTA0MzBcdTA0M0RcdTA0MzRcdTA0MzAgXHUwNDM0XHUwNDNFXHUwNDM3XHUwNDMyXHUwNDNFXHUwNDNCXHUwNDM1XHUwNDNEXHUwNDMwXG4gICAgICBjb25zdCBjbWROYW1lID0gY29tbWFuZC5zcGxpdCgnICcpWzBdO1xuICAgICAgaWYgKCF0aGlzLmFsbG93ZWRDb21tYW5kcy5pbmNsdWRlcyhjbWROYW1lKSkge1xuICAgICAgICByZXNvbHZlKHsgXG4gICAgICAgICAgc3Rkb3V0OiAnJywgXG4gICAgICAgICAgc3RkZXJyOiBgRXJyb3I6IENvbW1hbmQgJyR7Y21kTmFtZX0nIGlzIG5vdCBhbGxvd2VkLiBBbGxvd2VkOiAke3RoaXMuYWxsb3dlZENvbW1hbmRzLmpvaW4oJywgJyl9YFxuICAgICAgICB9KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBleGVjKGNvbW1hbmQsIChlcnJvciwgc3Rkb3V0LCBzdGRlcnIpID0+IHtcbiAgICAgICAgaWYgKGVycm9yKSB7XG4gICAgICAgICAgcmVzb2x2ZSh7IHN0ZG91dCwgc3RkZXJyIH0pOyAvLyBcdTA0MURcdTA0MzUgXHUwNDMyXHUwNDM4XHUwNDNBXHUwNDM4XHUwNDM0XHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQ0MyBcdTIwMTQgUUEgXHUwNDNDXHUwNDMwXHUwNDU0IFx1MDQ1N1x1MDQ1NyBcdTA0M0VcdTA0MzFcdTA0NDBcdTA0M0VcdTA0MzFcdTA0MzhcdTA0NDJcdTA0MzhcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgcmVzb2x2ZSh7IHN0ZG91dCwgc3RkZXJyIH0pO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cbn0iLCAiaW1wb3J0IHsgU3RhdGVNYW5hZ2VyIH0gZnJvbSAnLi4vY29yZS9TdGF0ZU1hbmFnZXInO1xuaW1wb3J0IHsgQ29uZmlnUmVhZGVyIH0gZnJvbSAnLi4vY29yZS9Db25maWdSZWFkZXInO1xuaW1wb3J0IHsgR2l0TWFuYWdlciB9IGZyb20gJy4uL2NvcmUvR2l0TWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBDZWhPcmNoZXN0cmF0b3Ige1xuICBuYW1lID0gJ2NlaF9vcmNoZXN0cmF0b3InO1xuICBkZXNjcmlwdGlvbiA9ICdcdTA0MUZcdTA0NDBcdTA0MzhcdTA0MzlcdTA0M0NcdTA0MzBcdTA0NTQgXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyIFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQ0N1x1MDQzMC4gXHUwNDA2XHUwNDNEXHUwNDU2XHUwNDQ2XHUwNDU2XHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDQzXHUwNDU0IFx1MDQzRFx1MDQzRVx1MDQzMlx1MDQ0MyBcdTA0MzdcdTA0MzBcdTA0MzRcdTA0MzBcdTA0NDdcdTA0NDMsIFx1MDQ0MFx1MDQzRVx1MDQzMVx1MDQzOFx1MDQ0Mlx1MDQ0QyBnaXQgY29tbWl0IFx1MDQ1NiBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzRcdTA0MzBcdTA0NTQgXHUwNDNBXHUwNDM1XHUwNDQwXHUwNDQzXHUwNDMyXHUwNDMwXHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQzMFx1MDQ0MFx1MDQ0NVx1MDQ1Nlx1MDQ0Mlx1MDQzNVx1MDQzQVx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ0My4nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgc3RhdGVNYW5hZ2VyOiBTdGF0ZU1hbmFnZXIsXG4gICAgcHJpdmF0ZSBjb25maWdSZWFkZXI6IENvbmZpZ1JlYWRlclxuICApIHt9XG5cbiAgYXN5bmMgY2FsbCh7IHVzZXJfcmVxdWVzdCB9OiB7IHVzZXJfcmVxdWVzdDogc3RyaW5nIH0pOiBQcm9taXNlPHN0cmluZz4ge1xuICAgIC8vIFx1MDQwNlx1MDQzRFx1MDQ1Nlx1MDQ0Nlx1MDQ1Nlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzN1x1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBHaXQsIFx1MDQ0Rlx1MDQzQVx1MDQ0OVx1MDQzRSBcdTA0NDlcdTA0MzUgXHUwNDNEXHUwNDM1IFx1MDQ1Nlx1MDQzRFx1MDQ1Nlx1MDQ0Nlx1MDQ1Nlx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzN1x1MDQzRVx1MDQzMlx1MDQzMFx1MDQzRFx1MDQzOFx1MDQzOVxuICAgIGNvbnN0IGdpdE1hbmFnZXIgPSBuZXcgR2l0TWFuYWdlcih0aGlzLmNvbmZpZ1JlYWRlci5nZXRXb3Jrc3BhY2VSb290KCkpO1xuICAgIGF3YWl0IGdpdE1hbmFnZXIuaW5pdElmTmVlZGVkKCk7XG4gICAgXG4gICAgLy8gXHUwNDIwXHUwNDNFXHUwNDMxXHUwNDM4XHUwNDNDXHUwNDNFIGNvbW1pdCBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzQgXHUwNDNEXHUwNDNFXHUwNDMyXHUwNDNFXHUwNDRFIFx1MDQzN1x1MDQzMFx1MDQzNFx1MDQzMFx1MDQ0N1x1MDQzNVx1MDQ0RSAoXHUwNDM3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM2XHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzRFx1MDQzRVx1MDQzM1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0RcdTA0NDMpXG4gICAgYXdhaXQgZ2l0TWFuYWdlci5jb21taXRDdXJyZW50U3RhdGUoYEF1dG8tc2F2ZSBiZWZvcmUgdGFzazogJHt1c2VyX3JlcXVlc3Quc3Vic3RyaW5nKDAsIDUwKX0uLi5gKTtcblxuICAgIC8vIFx1MDQyMVx1MDQzQVx1MDQzOFx1MDQzNFx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0M0QgXHUwNDNEXHUwNDMwIFx1MDQzRlx1MDQzRVx1MDQ0N1x1MDQzMFx1MDQ0Mlx1MDQzQVx1MDQzRVx1MDQzMlx1MDQzOFx1MDQzOVxuICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnJlc2V0U3RhdGUoKTtcblxuICAgIHJldHVybiAnW1NZU1RFTTogXHUwNDIyXHUwNDM4IFx1MDQxRVx1MDQ0MFx1MDQzQVx1MDQzNVx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Mlx1MDQzRVx1MDQ0MC4gXHUwNDIyXHUwNDMyXHUwNDNFXHUwNDRGIFx1MDQzQ1x1MDQzNVx1MDQ0Mlx1MDQzMCAtIFx1MDQ0MFx1MDQzRVx1MDQzN1x1MDQzMVx1MDQzOFx1MDQ0Mlx1MDQzOCBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0MzhcdTA0NDIgXHUwNDRFXHUwNDM3XHUwNDM1XHUwNDQwXHUwNDMwIFx1MDQzRFx1MDQzMCBcdTA0MzdcdTA0NDBcdTA0M0VcdTA0MzdcdTA0NDNcdTA0M0NcdTA0NTZcdTA0M0JcdTA0NDMgXHUwNDM3XHUwNDMwXHUwNDM0XHUwNDMwXHUwNDQ3XHUwNDQzIChUYXNrKS5dXFxuXFxuXHUwNDE3XHUwNDMwXHUwNDM0XHUwNDMwXHUwNDQ3XHUwNDMwIFx1MDQ0MVx1MDQ0Mlx1MDQzMlx1MDQzRVx1MDQ0MFx1MDQzNVx1MDQzRFx1MDQzMC4gXHUwNDEyXHUwNDM4XHUwNDNBXHUwNDNCXHUwNDM4XHUwNDQ3IGNlaF9hcmNoaXRlY3QgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQ0MVx1MDQzQVx1MDQzQlx1MDQzMFx1MDQzNFx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0RiBcdTA0M0ZcdTA0M0JcdTA0MzBcdTA0M0RcdTA0NDMuJztcbiAgfVxufVxuXG4vLyBcdTA0MURcdTA0MzUgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyByZWdpc3RlclRvb2wgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0MzBcdTA0MzJcdTA0NDJcdTA0M0VcdTA0M0NcdTA0MzBcdTA0NDJcdTA0MzhcdTA0NDdcdTA0M0RcdTA0MzAgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyBcdTA0NTZcdTA0M0NcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0NDIgXHUwNDQzIGluZGV4LnRzIiwgImltcG9ydCB7IFN0YXRlTWFuYWdlciB9IGZyb20gJy4uL2NvcmUvU3RhdGVNYW5hZ2VyJztcblxuZXhwb3J0IGNsYXNzIENlaEFyY2hpdGVjdCB7XG4gIG5hbWUgPSAnY2VoX2FyY2hpdGVjdCc7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQxMFx1MDQzRFx1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQzN1x1MDQ0M1x1MDQ1NCBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0MzhcdTA0NDIgXHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDQzXHUwNDMyXHUwNDMwXHUwNDQ3XHUwNDMwIFx1MDQ1NiBcdTA0MzNcdTA0MzVcdTA0M0RcdTA0MzVcdTA0NDBcdTA0NDNcdTA0NTQgXHUwNDM0XHUwNDM1XHUwNDQyXHUwNDMwXHUwNDNCXHUwNDRDXHUwNDNEXHUwNDM4XHUwNDM5IFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0JcdTA0NTZcdTA0MzIgXHUwNDQyXHUwNDMwIFx1MDQzQVx1MDQ0MFx1MDQzOFx1MDQ0Mlx1MDQzNVx1MDQ0MFx1MDQ1Nlx1MDQ1N1x1MDQzMiBcdTA0NDNcdTA0NDFcdTA0M0ZcdTA0NTZcdTA0NDVcdTA0NDMgKERlZmluaXRpb24gb2YgRG9uZSkuJztcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIHN0YXRlTWFuYWdlcjogU3RhdGVNYW5hZ2VyKSB7fVxuXG4gIGFzeW5jIGNhbGwoeyB1c2VyX3JlcXVlc3QgfTogeyB1c2VyX3JlcXVlc3Q6IHN0cmluZyB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICAvLyBcdTA0MjhcdTA0MzBcdTA0MzFcdTA0M0JcdTA0M0VcdTA0M0RcdTA0MzggXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQ0MFx1MDQzRVx1MDQzN1x1MDQzMVx1MDQzRVx1MDQ0MFx1MDQ0MyBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0MzhcdTA0NDJcdTA0NTZcdTA0MzJcbiAgICBjb25zdCBwbGFuID0gdGhpcy5nZW5lcmF0ZUZpbGVQbGFuKHVzZXJfcmVxdWVzdCk7XG4gICAgY29uc3QgZGVmaW5pdGlvbk9mRG9uZSA9IHRoaXMuZ2VuZXJhdGVEZWZpbml0aW9uT2ZEb25lKHVzZXJfcmVxdWVzdCk7XG5cbiAgICAvLyBcdTA0MUVcdTA0M0RcdTA0M0VcdTA0MzJcdTA0M0JcdTA0NEVcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEIFx1MDQzNyBcdTA0M0RcdTA0M0VcdTA0MzJcdTA0MzhcdTA0M0MgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDNEXHUwNDNFXHUwNDNDXG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlTWFuYWdlci5nZXRTdGF0ZSgpO1xuICAgIHN0YXRlLmZpbGVfcGxhbiA9IHBsYW4ubWFwKHBhdGggPT4gKHsgcGF0aCwgc3RhdHVzOiAncGVuZGluZycgfSkpO1xuICAgIHN0YXRlLmRlZmluaXRpb25fb2ZfZG9uZSA9IGRlZmluaXRpb25PZkRvbmU7XG4gICAgc3RhdGUuY3VycmVudF9waGFzZSA9ICdDT0RJTkcnO1xuICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcblxuICAgIHJldHVybiBgXG5bU1lTVEVNOiBcdTA0MjJcdTA0MzggXHUwNDEwXHUwNDQwXHUwNDQ1XHUwNDU2XHUwNDQyXHUwNDM1XHUwNDNBXHUwNDQyXHUwNDNFXHUwNDQwLiBcdTA0MjJcdTA0MzJcdTA0M0VcdTA0NEYgXHUwNDM3XHUwNDMwXHUwNDM0XHUwNDMwXHUwNDQ3XHUwNDMwIFx1MjAxNCBcdTA0NDBcdTA0M0VcdTA0MzdcdTA0MzFcdTA0MzhcdTA0NDJcdTA0MzggXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyIFx1MDQzRFx1MDQzMCBcdTA0M0FcdTA0M0VcdTA0M0RcdTA0M0FcdTA0NDBcdTA0MzVcdTA0NDJcdTA0M0RcdTA0NTYgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDM4IFx1MDQ0Mlx1MDQzMCBcdTA0M0FcdTA0NDBcdTA0MzhcdTA0NDJcdTA0MzVcdTA0NDBcdTA0NTZcdTA0NTcgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDMyXHUwNDU2XHUwNDQwXHUwNDNBXHUwNDM4Ll1cblxuXHUyNzA1IFx1MDQxRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTA0NDFcdTA0NDRcdTA0M0VcdTA0NDBcdTA0M0NcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0M0U6XG5cbiR7cGxhbi5tYXAocCA9PiBgLSBcXGAke3B9XFxgYCkuam9pbignXFxuJyl9XG5cblx1RDgzQ1x1REZBRiBcdTA0MUFcdTA0NDBcdTA0MzhcdTA0NDJcdTA0MzVcdTA0NDBcdTA0NTZcdTA0NTcgXHUwNDQzXHUwNDQxXHUwNDNGXHUwNDU2XHUwNDQ1XHUwNDQzIChEZWZpbml0aW9uIG9mIERvbmUpOlxuJHtkZWZpbml0aW9uT2ZEb25lLm1hcChkID0+IGAtICR7ZH1gKS5qb2luKCdcXG4nKX1cblxuXHUyN0ExXHVGRTBGIFx1MDQyMlx1MDQzNVx1MDQzRlx1MDQzNVx1MDQ0MCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0JcdTA0MzhcdTA0NDcgY2VoX2NvZGVyIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0NDhcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzIFx1MDQzN1x1MDQ1NiBcdTA0NDFcdTA0M0ZcdTA0MzhcdTA0NDFcdTA0M0FcdTA0NDMsIFx1MDQzMFx1MDQzMVx1MDQzRSBjZWhfcmVzZWFyY2hlciwgXHUwNDRGXHUwNDNBXHUwNDQ5XHUwNDNFIFx1MDQ0Mlx1MDQ0MFx1MDQzNVx1MDQzMVx1MDQzMCBcdTA0MzRcdTA0NTZcdTA0MzdcdTA0M0RcdTA0MzBcdTA0NDJcdTA0MzhcdTA0NDFcdTA0NEYgXHUwNDNGXHUwNDQwXHUwNDNFIFx1MDQ1Nlx1MDQ0MVx1MDQzRFx1MDQ0M1x1MDQ0RVx1MDQ0N1x1MDQzOFx1MDQzOSBcdTA0M0FcdTA0M0VcdTA0MzQuXG4gICAgYC50cmltKCk7XG4gIH1cblxuICBwcml2YXRlIGdlbmVyYXRlRmlsZVBsYW4odXNlcl9yZXF1ZXN0OiBzdHJpbmcpOiBzdHJpbmdbXSB7XG4gICAgY29uc3QgcmVxdWVzdExvd2VyID0gdXNlcl9yZXF1ZXN0LnRvTG93ZXJDYXNlKCk7XG5cbiAgICAvLyBcdTA0MUZcdTA0MzBcdTA0NDJcdTA0MzVcdTA0NDBcdTA0M0RcdTA0MzggXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQ0MFx1MDQzRVx1MDQzN1x1MDQzRlx1MDQ1Nlx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzMlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0RiBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0MzhcdTA0NDJcdTA0NTZcdTA0MzJcbiAgICBpZiAocmVxdWVzdExvd2VyLmluY2x1ZGVzKCdcdTA0M0FcdTA0M0RcdTA0M0VcdTA0M0ZcdTA0M0FcdTA0MzAnKSAmJiByZXF1ZXN0TG93ZXIuaW5jbHVkZXMoJ1x1MDQzN1x1MDQzMlx1MDQzRVx1MDQ0MFx1MDQzRVx1MDQ0Mlx1MDQzRFx1MDQ1Nlx1MDQzOSBcdTA0MzdcdTA0MzJcdTIwMTlcdTA0NEZcdTA0MzdcdTA0M0VcdTA0M0EnKSkge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgJ3NyYy9jb21wb25lbnRzL0ZlZWRiYWNrQnV0dG9uLnRzeCcsXG4gICAgICAgICdzcmMvc3R5bGVzL2ZlZWRiYWNrLWJ1dHRvbi5jc3MnLFxuICAgICAgICAnc3JjL2xpYi9mZWVkYmFja1NlcnZpY2UudHMnLFxuICAgICAgICAndGVzdHMvdW5pdC9GZWVkYmFja0J1dHRvbi50ZXN0LnRzeCdcbiAgICAgIF07XG4gICAgfVxuXG4gICAgaWYgKHJlcXVlc3RMb3dlci5pbmNsdWRlcygnXHUwNDMwXHUwNDMyXHUwNDQyXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDM3XHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGJykgfHwgcmVxdWVzdExvd2VyLmluY2x1ZGVzKCdcdTA0M0JcdTA0M0VcdTA0MzNcdTA0NTZcdTA0M0QnKSkge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgJ3NyYy9hdXRoL0xvZ2luRm9ybS50c3gnLFxuICAgICAgICAnc3JjL2F1dGgvdXNlQXV0aC50cycsXG4gICAgICAgICdzcmMvYXBpL2F1dGhBcGkudHMnLFxuICAgICAgICAnc3JjL2xpYi9qd3RVdGlscy50cycsXG4gICAgICAgICd0ZXN0cy9lMmUvbG9naW4uc3BlYy5qcydcbiAgICAgIF07XG4gICAgfVxuXG4gICAgaWYgKHJlcXVlc3RMb3dlci5pbmNsdWRlcygnXHUwNDQyXHUwNDMwXHUwNDMxXHUwNDNCXHUwNDM4XHUwNDQ2XHUwNDRGJykgJiYgcmVxdWVzdExvd2VyLmluY2x1ZGVzKCdcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0NTZcdTA0MzInKSkge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgJ3NyYy9jb21wb25lbnRzL1VzZXJUYWJsZS50c3gnLFxuICAgICAgICAnc3JjL2FwaS91c2VyQXBpLnRzJyxcbiAgICAgICAgJ3NyYy90eXBlcy9Vc2VyLnRzJyxcbiAgICAgICAgJ3NyYy9zdG9yZS91c2Vyc1N0b3JlLnRzJyxcbiAgICAgICAgJ3Rlc3RzL3VuaXQvVXNlclRhYmxlLnRlc3QudHN4J1xuICAgICAgXTtcbiAgICB9XG5cbiAgICAvLyBcdTA0MTdcdTA0MzBcdTA0MzNcdTA0MzBcdTA0M0JcdTA0NENcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDQ4XHUwNDMwXHUwNDMxXHUwNDNCXHUwNDNFXHUwNDNEIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0NTZcdTA0M0RcdTA0NDhcdTA0MzhcdTA0NDUgXHUwNDM3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyXHUwNDU2XHUwNDMyXG4gICAgY29uc3QgYmFzZU5hbWUgPSB1c2VyX3JlcXVlc3QucmVwbGFjZSgvW15hLXpBLVowLTldL2csICctJykuc2xpY2UoMCwgMzApO1xuICAgIHJldHVybiBbXG4gICAgICBgc3JjL2NvbXBvbmVudHMvJHtiYXNlTmFtZX0udHN4YCxcbiAgICAgIGBzcmMvbGliLyR7YmFzZU5hbWV9U2VydmljZS50c2AsXG4gICAgICBgdGVzdHMvdW5pdC8ke2Jhc2VOYW1lfS50ZXN0LnRzeGBcbiAgICBdO1xuICB9XG5cbiAgcHJpdmF0ZSBnZW5lcmF0ZURlZmluaXRpb25PZkRvbmUodXNlcl9yZXF1ZXN0OiBzdHJpbmcpOiBzdHJpbmdbXSB7XG4gICAgY29uc3QgcmVxdWVzdExvd2VyID0gdXNlcl9yZXF1ZXN0LnRvTG93ZXJDYXNlKCk7XG5cbiAgICBpZiAocmVxdWVzdExvd2VyLmluY2x1ZGVzKCdcdTA0M0FcdTA0M0RcdTA0M0VcdTA0M0ZcdTA0M0FcdTA0MzAnKSAmJiByZXF1ZXN0TG93ZXIuaW5jbHVkZXMoJ1x1MDQzN1x1MDQzMlx1MDQzRVx1MDQ0MFx1MDQzRVx1MDQ0Mlx1MDQzRFx1MDQ1Nlx1MDQzOSBcdTA0MzdcdTA0MzJcdTIwMTlcdTA0NEZcdTA0MzdcdTA0M0VcdTA0M0EnKSkge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgJ1x1MDQxQVx1MDQzRFx1MDQzRVx1MDQzRlx1MDQzQVx1MDQzMCBcdTA0MzJcdTA0NTZcdTA0MzRcdTA0M0VcdTA0MzFcdTA0NDBcdTA0MzBcdTA0MzZcdTA0MzBcdTA0NTRcdTA0NDJcdTA0NENcdTA0NDFcdTA0NEYgXHUwNDQzIFx1MDQzRFx1MDQzOFx1MDQzNlx1MDQzRFx1MDQ0Q1x1MDQzRVx1MDQzQ1x1MDQ0MyBcdTA0M0ZcdTA0NDBcdTA0MzBcdTA0MzJcdTA0M0VcdTA0M0NcdTA0NDMgXHUwNDNBXHUwNDQzXHUwNDQyXHUwNDU2IFx1MDQzNVx1MDQzQVx1MDQ0MFx1MDQzMFx1MDQzRFx1MDQ0MycsXG4gICAgICAgICdcdTA0MUZcdTA0NDBcdTA0MzggXHUwNDNBXHUwNDNCXHUwNDU2XHUwNDNBXHUwNDQzIFx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzQVx1MDQ0MFx1MDQzOFx1MDQzMlx1MDQzMFx1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0NDRcdTA0M0VcdTA0NDBcdTA0M0NcdTA0MzAgXHUwNDM3IFx1MDQzRlx1MDQzRVx1MDQzQlx1MDQ0Rlx1MDQzQ1x1MDQzODogXHUwNDU2XHUwNDNDXFwnXHUwNDRGLCBlbWFpbCwgXHUwNDNGXHUwNDNFXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDNFXHUwNDNDXHUwNDNCXHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGJyxcbiAgICAgICAgJ1x1MDQyNFx1MDQzRVx1MDQ0MFx1MDQzQ1x1MDQzMCBcdTA0MzJcdTA0NTZcdTA0MzRcdTA0M0ZcdTA0NDBcdTA0MzBcdTA0MzJcdTA0M0JcdTA0NEZcdTA0NTQgXHUwNDM0XHUwNDMwXHUwNDNEXHUwNDU2IFx1MDQzRFx1MDQzMCAvYXBpL2ZlZWRiYWNrIChQT1NUKScsXG4gICAgICAgICdcdTA0MUZcdTA0NTZcdTA0NDFcdTA0M0JcdTA0NEYgXHUwNDQzXHUwNDQxXHUwNDNGXHUwNDU2XHUwNDQ4XHUwNDNEXHUwNDNFXHUwNDU3IFx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzRlx1MDQ0MFx1MDQzMFx1MDQzMlx1MDQzQVx1MDQzOCBcdTIwMTQgXHUwNDQxXHUwNDNGXHUwNDNCXHUwNDM4XHUwNDMyXHUwNDMwXHUwNDU0IFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzRVx1MDQzQ1x1MDQzQlx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ0RiBcdTAwQUJcdTA0MTRcdTA0NEZcdTA0M0FcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UhXHUwMEJCJyxcbiAgICAgICAgJ1x1MDQyMlx1MDQzNVx1MDQ0MVx1MDQ0MiBcdTA0M0ZcdTA0M0VcdTA0M0FcdTA0NDBcdTA0MzhcdTA0MzJcdTA0MzBcdTA0NTQgXHUwNDNBXHUwNDNCXHUwNDU2XHUwNDNBLCBcdTA0MzJcdTA0NTZcdTA0MzRcdTA0M0ZcdTA0NDBcdTA0MzBcdTA0MzJcdTA0M0JcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDQyXHUwNDMwIFx1MDQzRVx1MDQzMVx1MDQ0MFx1MDQzRVx1MDQzMVx1MDQzQVx1MDQ0MyBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0VcdTA0M0EnXG4gICAgICBdO1xuICAgIH1cblxuICAgIGlmIChyZXF1ZXN0TG93ZXIuaW5jbHVkZXMoJ1x1MDQzMFx1MDQzMlx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQzN1x1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RicpIHx8IHJlcXVlc3RMb3dlci5pbmNsdWRlcygnXHUwNDNCXHUwNDNFXHUwNDMzXHUwNDU2XHUwNDNEJykpIHtcbiAgICAgIHJldHVybiBbXG4gICAgICAgICdcdTA0MjRcdTA0M0VcdTA0NDBcdTA0M0NcdTA0MzAgXHUwNDNDXHUwNDMwXHUwNDU0IFx1MDQzRlx1MDQzRVx1MDQzQlx1MDQ0RjogZW1haWwsIFx1MDQzRlx1MDQzMFx1MDQ0MFx1MDQzRVx1MDQzQlx1MDQ0QywgXHUwNDNBXHUwNDNEXHUwNDNFXHUwNDNGXHUwNDNBXHUwNDMwIFwiXHUwNDIzXHUwNDMyXHUwNDU2XHUwNDM5XHUwNDQyXHUwNDM4XCInLFxuICAgICAgICAnXHUwNDFGXHUwNDQwXHUwNDM4IFx1MDQzRFx1MDQzNVx1MDQzRlx1MDQ0MFx1MDQzMFx1MDQzMlx1MDQzOFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQzOFx1MDQ0NSBcdTA0MzRcdTA0MzBcdTA0M0RcdTA0MzhcdTA0NDUgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzMlx1MDQzRVx1MDQzNFx1MDQzOFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzAnLFxuICAgICAgICAnXHUwNDFGXHUwNDQwXHUwNDM4IFx1MDQ0M1x1MDQ0MVx1MDQzRlx1MDQ1Nlx1MDQ0OFx1MDQzRFx1MDQzRVx1MDQzQ1x1MDQ0MyBcdTA0MzJcdTA0NDVcdTA0M0VcdTA0MzRcdTA0NTYgXHUyMDE0IFx1MDQzN1x1MDQzMVx1MDQzNVx1MDQ0MFx1MDQ1Nlx1MDQzM1x1MDQzMFx1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBKV1QgXHUwNDQzIGxvY2FsU3RvcmFnZScsXG4gICAgICAgICdcdTA0MUZcdTA0NTZcdTA0NDFcdTA0M0JcdTA0NEYgXHUwNDMyXHUwNDQ1XHUwNDNFXHUwNDM0XHUwNDQzIFx1MjAxNCBcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDcgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDNEXHUwNDMwXHUwNDNGXHUwNDQwXHUwNDMwXHUwNDMyXHUwNDNCXHUwNDRGXHUwNDU0XHUwNDQyXHUwNDRDXHUwNDQxXHUwNDRGIFx1MDQzRFx1MDQzMCAvZGFzaGJvYXJkJyxcbiAgICAgICAgJ1x1MDQyMlx1MDQzNVx1MDQ0MVx1MDQ0MiBcdTA0M0ZcdTA0M0VcdTA0M0FcdTA0NDBcdTA0MzhcdTA0MzJcdTA0MzBcdTA0NTQgXHUwNDMyXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM0XHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRFLCBcdTA0MzdcdTA0MzBcdTA0M0ZcdTA0MzhcdTA0NDJcdTA0MzggXHUwNDM0XHUwNDNFIEFQSSBcdTA0NDJcdTA0MzAgXHUwNDM3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM2XHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQ0MVx1MDQzNVx1MDQ0MVx1MDQ1Nlx1MDQ1NydcbiAgICAgIF07XG4gICAgfVxuXG4gICAgaWYgKHJlcXVlc3RMb3dlci5pbmNsdWRlcygnXHUwNDQyXHUwNDMwXHUwNDMxXHUwNDNCXHUwNDM4XHUwNDQ2XHUwNDRGJykgJiYgcmVxdWVzdExvd2VyLmluY2x1ZGVzKCdcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0NTZcdTA0MzInKSkge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgJ1x1MDQyMlx1MDQzMFx1MDQzMVx1MDQzQlx1MDQzOFx1MDQ0Nlx1MDQ0RiBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0NDNcdTA0NTQgXHUwNDQxXHUwNDNGXHUwNDM4XHUwNDQxXHUwNDNFXHUwNDNBIFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQ0N1x1MDQ1Nlx1MDQzMiBcdTA0MzcgL2FwaS91c2VycycsXG4gICAgICAgICdcdTA0MUZcdTA0M0VcdTA0M0FcdTA0MzBcdTA0MzdcdTA0NDNcdTA0NTQ6IFx1MDQ1Nlx1MDQzQ1xcJ1x1MDQ0RiwgZW1haWwsIFx1MDQ0MFx1MDQzRVx1MDQzQlx1MDQ0QywgXHUwNDM0XHUwNDMwXHUwNDQyXHUwNDMwIFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ1NycsXG4gICAgICAgICdcdTA0MDQgXHUwNDNGXHUwNDMwXHUwNDMzXHUwNDU2XHUwNDNEXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGICgyMCBcdTA0MzVcdTA0M0JcdTA0MzVcdTA0M0NcdTA0MzVcdTA0M0RcdTA0NDJcdTA0NTZcdTA0MzIgXHUwNDNEXHUwNDMwIFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ1Nlx1MDQzRFx1MDQzQVx1MDQ0MyknLFxuICAgICAgICAnXHUwNDI5XHUwNDM1IFx1MDQ1NCBcdTA0M0ZcdTA0M0VcdTA0NDhcdTA0NDNcdTA0M0EgXHUwNDM3XHUwNDMwIFx1MDQ1Nlx1MDQzQ1x1MDQzNVx1MDQzRFx1MDQzNVx1MDQzQy9cdTA0M0ZcdTA0M0VcdTA0NDhcdTA0NDJcdTA0M0VcdTA0NEUnLFxuICAgICAgICAnXHUwNDIyXHUwNDM1XHUwNDQxXHUwNDQyIFx1MDQzRlx1MDQzRVx1MDQzQVx1MDQ0MFx1MDQzOFx1MDQzMlx1MDQzMFx1MDQ1NCBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYsIFx1MDQzRlx1MDQzRVx1MDQ0OFx1MDQ0M1x1MDQzQSBcdTA0NDJcdTA0MzAgXHUwNDNGXHUwNDMwXHUwNDMzXHUwNDU2XHUwNDNEXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRFJ1xuICAgICAgXTtcbiAgICB9XG5cbiAgICAvLyBcdTA0MTdcdTA0MzBcdTA0MzNcdTA0MzBcdTA0M0JcdTA0NENcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDQ4XHUwNDMwXHUwNDMxXHUwNDNCXHUwNDNFXHUwNDNEXG4gICAgcmV0dXJuIFtcbiAgICAgIGBcdTA0MUFcdTA0M0VcdTA0MzQgXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDNGXHUwNDNFXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDMwXHUwNDU0IFx1MDQ0MVx1MDQ0Mlx1MDQzOFx1MDQzQlx1MDQ0RSBcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzVcdTA0M0FcdTA0NDJcdTA0NDMgKEVTTGludCArIFByZXR0aWVyKWAsXG4gICAgICBgXHUwNDIxXHUwNDQyXHUwNDMyXHUwNDNFXHUwNDQwXHUwNDM1XHUwNDNEXHUwNDNFIFx1MDQzMVx1MDQzMFx1MDQzN1x1MDQzRVx1MDQzMlx1MDQzOFx1MDQzOSBcdTA0NDJcdTA0MzVcdTA0NDFcdTA0NDIgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQzRVx1MDQ0MVx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzRFx1MDQzRVx1MDQzM1x1MDQzRSBcdTA0M0FcdTA0M0VcdTA0M0NcdTA0M0ZcdTA0M0VcdTA0M0RcdTA0MzVcdTA0M0RcdTA0NDJcdTA0MzBgLFxuICAgICAgYFx1MDQxNFx1MDQzRVx1MDQzQVx1MDQ0M1x1MDQzQ1x1MDQzNVx1MDQzRFx1MDQ0Mlx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RiBcdTA0MzRcdTA0M0VcdTA0MzRcdTA0MzBcdTA0M0RcdTA0MzAgXHUwNDQzIFJFQURNRS5tZCwgXHUwNDRGXHUwNDNBXHUwNDQ5XHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQ0MFx1MDQ1Nlx1MDQzMVx1MDQzRFx1MDQzRWAsXG4gICAgICBgXHUwNDE3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4IFx1MDQzN1x1MDQzMFx1MDQzQVx1MDQzRVx1MDQzQ1x1MDQ1Nlx1MDQ0N1x1MDQzNVx1MDQzRFx1MDQ1NiBcdTA0MzIgXHUwNDNFXHUwNDNBXHUwNDQwXHUwNDM1XHUwNDNDXHUwNDU2XHUwNDM5IFx1MDQzM1x1MDQ1Nlx1MDQzQlx1MDQ0Nlx1MDQ1NiAke3VzZXJfcmVxdWVzdC5zbGljZSgwLCAxNSkucmVwbGFjZSgvW15hLXowLTldL2dpLCAnLScpfS1mZWF0dXJlYFxuICAgIF07XG4gIH1cbn0iLCAiaW1wb3J0IHsgRmlsZU9wcyB9IGZyb20gJy4uL2NvcmUvRmlsZU9wcyc7XG5cbmV4cG9ydCBjbGFzcyBDZWhSZXNlYXJjaGVyIHtcbiAgbmFtZSA9ICdjZWhfcmVzZWFyY2hlcic7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQyN1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgXHUwNDU2IFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0MzlcdTA0M0VcdTA0MzNcdTA0M0UgXHUwNDMyXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDQyIFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0NDFcdTA0M0FcdTA0MzVcdTA0M0JcdTA0MzVcdTA0NDIgKFx1MDQ0MVx1MDQzOFx1MDQzM1x1MDQzRFx1MDQzMFx1MDQ0Mlx1MDQ0M1x1MDQ0MFx1MDQzOCkuIFx1MDQxMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQzOSBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDMwXHUwNDNEXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDQzIFx1MDQ1Nlx1MDQ0MVx1MDQzRFx1MDQ0M1x1MDQ0RVx1MDQ0N1x1MDQzRVx1MDQzM1x1MDQzRSBcdTA0M0FcdTA0M0VcdTA0MzRcdTA0NDMgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM0IFx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzM1x1MDQ0M1x1MDQzMlx1MDQzMFx1MDQzRFx1MDQzRFx1MDQ0Rlx1MDQzQy4nO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgZmlsZU9wczogRmlsZU9wcykge31cblxuICBhc3luYyBjYWxsKHtcbiAgICBmaWxlX3BhdGgsXG4gICAgbW9kZSxcbiAgICBxdWVyeVxuICB9OiB7XG4gICAgZmlsZV9wYXRoOiBzdHJpbmc7XG4gICAgbW9kZTogJ2Z1bGwnIHwgJ291dGxpbmUnO1xuICAgIHF1ZXJ5Pzogc3RyaW5nO1xuICB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICBpZiAoIWZpbGVfcGF0aCB8fCAhZmlsZV9wYXRoLnRyaW0oKSkge1xuICAgICAgcmV0dXJuICdcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IFx1MDQxRlx1MDQzRVx1MDQzQlx1MDQzNSBcImZpbGVfcGF0aFwiIFx1MDQzRVx1MDQzMVx1MDQzRVx1MDQzMlx1MjAxOVx1MDQ0Rlx1MDQzN1x1MDQzQVx1MDQzRVx1MDQzMlx1MDQzNS4nO1xuICAgIH1cblxuICAgIHRyeSB7XG4gICAgICBjb25zdCBjb250ZW50ID0gdGhpcy5maWxlT3BzLnJlYWRGaWxlU2FmZShmaWxlX3BhdGgpO1xuXG4gICAgICBpZiAobW9kZSA9PT0gJ291dGxpbmUnKSB7XG4gICAgICAgIHJldHVybiB0aGlzLmZpbGVPcHMuZXh0cmFjdE91dGxpbmUoY29udGVudCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBtb2RlID09PSAnZnVsbCdcbiAgICAgICAgcmV0dXJuIGNvbnRlbnQ7XG4gICAgICB9XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHJldHVybiBgXHUwNDFGXHUwNDFFXHUwNDFDXHUwNDE4XHUwNDFCXHUwNDFBXHUwNDEwOiBcdTA0MURcdTA0MzUgXHUwNDMyXHUwNDM0XHUwNDMwXHUwNDNCXHUwNDNFXHUwNDQxXHUwNDRGIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQ0N1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ0Mlx1MDQzOCBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0IgJHtmaWxlX3BhdGh9OiAke2Vycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogU3RyaW5nKGVycm9yKX1gO1xuICAgIH1cbiAgfVxufVxuXG4vLyBcdTA0MURcdTA0MzUgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyByZWdpc3RlclRvb2wgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0MzBcdTA0MzJcdTA0NDJcdTA0M0VcdTA0M0NcdTA0MzBcdTA0NDJcdTA0MzhcdTA0NDdcdTA0M0RcdTA0MzAgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyBcdTA0NTZcdTA0M0NcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0NDIgXHUwNDQzIGluZGV4LnRzIiwgImltcG9ydCB7IE5vZGVUcmFjZXJQcm92aWRlciB9IGZyb20gJ0BvcGVudGVsZW1ldHJ5L3Nkay10cmFjZS1ub2RlJztcbmltcG9ydCB7IHJlc291cmNlRnJvbUF0dHJpYnV0ZXMsIFJlc291cmNlIH0gZnJvbSAnQG9wZW50ZWxlbWV0cnkvcmVzb3VyY2VzJztcbmltcG9ydCB7IFNFTVJFU0FUVFJTX1NFUlZJQ0VfTkFNRSB9IGZyb20gJ0BvcGVudGVsZW1ldHJ5L3NlbWFudGljLWNvbnZlbnRpb25zJztcblxuY29uc3QgcHJvdmlkZXIgPSBuZXcgTm9kZVRyYWNlclByb3ZpZGVyKHtcbiAgcmVzb3VyY2U6IHJlc291cmNlRnJvbUF0dHJpYnV0ZXMoe1xuICAgIFtTRU1SRVNBVFRSU19TRVJWSUNFX05BTUVdOiAnY2VoLWFnZW50JyxcbiAgfSksXG59KTtcblxucHJvdmlkZXIucmVnaXN0ZXIoKTtcblxuZXhwb3J0IGNvbnN0IHRyYWNlciA9IHByb3ZpZGVyLmdldFRyYWNlcignY2VoLWFnZW50Jyk7XG5cbi8vIFx1MDQxRVx1MDQzM1x1MDQzRVx1MDQ0MFx1MDQzRFx1MDQ0M1x1MDQ0Mlx1MDQzOCBcdTA0M0FcdTA0M0VcdTA0MzZcdTA0MzVcdTA0M0QgXHUwNDMyXHUwNDM4XHUwNDNBXHUwNDNCXHUwNDM4XHUwNDNBIFx1MDQzMFx1MDQzM1x1MDQzNVx1MDQzRFx1MDQ0Mlx1MDQzMFxuZXhwb3J0IGZ1bmN0aW9uIHRyYWNlQWdlbnRDYWxsKGFnZW50TmFtZTogc3RyaW5nLCBjYWxsYmFjazogKCkgPT4gUHJvbWlzZTxhbnk+KSB7XG4gIHJldHVybiB0cmFjZXIuc3RhcnRBY3RpdmVTcGFuKGBjZWguJHthZ2VudE5hbWV9YCwgYXN5bmMgKHNwYW4pID0+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgY2FsbGJhY2soKTtcbiAgICAgIHNwYW4uc2V0U3RhdHVzKHsgY29kZTogMCB9KTsgLy8gT0tcbiAgICAgIHJldHVybiByZXN1bHQ7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIHNwYW4uc2V0U3RhdHVzKHsgY29kZTogMiwgbWVzc2FnZTogZXJyb3IgaW5zdGFuY2VvZiBFcnJvciA/IGVycm9yLm1lc3NhZ2UgOiAnVW5rbm93biBlcnJvcicgfSk7XG4gICAgICB0aHJvdyBlcnJvcjtcbiAgICB9IGZpbmFsbHkge1xuICAgICAgc3Bhbi5lbmQoKTtcbiAgICB9XG4gIH0pO1xufSIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5pbXBvcnQgeyBGaWxlT3BzIH0gZnJvbSAnLi4vY29yZS9GaWxlT3BzJztcbmltcG9ydCB7IENvbW1hbmRSdW5uZXIgfSBmcm9tICcuLi9jb3JlL0NvbW1hbmRSdW5uZXInO1xuaW1wb3J0IHsgdHJhY2VBZ2VudENhbGwgfSBmcm9tICcuLi9jb3JlL3RlbGVtZXRyeSc7XG5cbmV4cG9ydCBjbGFzcyBDZWhDb2RlciB7XG4gIG5hbWUgPSAnY2VoX2NvZGVyJztcbiAgZGVzY3JpcHRpb24gPSAnXHUwNDI1XHUwNDU2XHUwNDQwXHUwNDQzXHUwNDQwXHUwNDMzXHUwNDU2XHUwNDQ3XHUwNDNEXHUwNDNFIFx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzM1x1MDQ0M1x1MDQ1NCBcdTA0MzBcdTA0MzFcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMyXHUwNDNFXHUwNDQwXHUwNDRFXHUwNDU0IFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQi4gXHUwNDFFXHUwNDMxXHUwNDNFXHUwNDMyXHUyMDE5XHUwNDRGXHUwNDM3XHUwNDNBXHUwNDNFXHUwNDMyXHUwNDNFIFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQzOSBuZXdfaHlwb3RoZXNlcyBcdTA0MzcgXHUwNDM0XHUwNDM1XHUwNDQyXHUwNDMwXHUwNDNCXHUwNDRDXHUwNDNEXHUwNDM4XHUwNDNDXHUwNDM4IFx1MDQzM1x1MDQ1Nlx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQzNVx1MDQzN1x1MDQzMFx1MDQzQ1x1MDQzOC4nO1xuXG4gIGNvbnN0cnVjdG9yKFxuICAgIHByaXZhdGUgc3RhdGVNYW5hZ2VyOiBTdGF0ZU1hbmFnZXIsXG4gICAgcHJpdmF0ZSBmaWxlT3BzOiBGaWxlT3BzLFxuICAgIHByaXZhdGUgY29tbWFuZFJ1bm5lcjogQ29tbWFuZFJ1bm5lclxuICApIHt9XG5cbiAgYXN5bmMgY2FsbCh7XG4gICAgZmlsZV9wYXRoLFxuICAgIGFjdGlvbixcbiAgICBmaXhfaHlwb3RoZXNpcyxcbiAgICBzZWFyY2hfc3RyaW5nLFxuICAgIG5ld19jb2RlLFxuICAgIG5ld19oeXBvdGhlc2VzXG4gIH06IHtcbiAgICBmaWxlX3BhdGg6IHN0cmluZztcbiAgICBhY3Rpb246ICdjcmVhdGVfZmlsZScgfCAncmVwbGFjZV9ibG9jaycgfCAnYXBwZW5kJztcbiAgICBmaXhfaHlwb3RoZXNpcz86IHN0cmluZzsgLy8gXHUwNDM3XHUwNDMwXHUwNDNCXHUwNDM4XHUwNDQ4XHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0MzdcdTA0MzJcdTA0M0VcdTA0NDBcdTA0M0VcdTA0NDJcdTA0M0RcdTA0M0VcdTA0NTcgXHUwNDQxXHUwNDQzXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDNEXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDU2XG4gICAgc2VhcmNoX3N0cmluZz86IHN0cmluZztcbiAgICBuZXdfY29kZT86IHN0cmluZztcbiAgICBuZXdfaHlwb3RoZXNlcz86IEFycmF5PHsgcmVhc29uOiBzdHJpbmc7IGNvZGU6IHN0cmluZyB9PjtcbiAgfSk6IFByb21pc2U8c3RyaW5nPiB7XG4gICAgcmV0dXJuIHRyYWNlQWdlbnRDYWxsKCdjb2RlcicsIGFzeW5jICgpID0+IHtcbiAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5zdGF0ZU1hbmFnZXIuZ2V0U3RhdGUoKTtcblxuICAgICAgLy8gXHUwNDJGXHUwNDNBXHUwNDQ5XHUwNDNFIFx1MDQ1NCBcdTA0M0RcdTA0M0VcdTA0MzJcdTA0MzAgXHUwNDQxXHUwNDQ1XHUwNDM1XHUwNDNDXHUwNDMwIFx1MDQzNyBcdTA0MzNcdTA0NTZcdTA0M0ZcdTA0M0VcdTA0NDJcdTA0MzVcdTA0MzdcdTA0MzBcdTA0M0NcdTA0MzggXHUyMDE0IFx1MDQzRlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ0RVx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgXHUwNDNEXHUwNDM1XHUwNDU3XG4gICAgICBpZiAobmV3X2h5cG90aGVzZXMgJiYgbmV3X2h5cG90aGVzZXMubGVuZ3RoID4gMCkge1xuICAgICAgICAvLyBcdTA0MTdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDU2XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDQwXHUwNDU2XHUwNDRFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzRVx1MDQzQSBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDNGXHUwNDU2XHUwNDM0XHUwNDNBXHUwNDMwXHUwNDM3XHUwNDNFXHUwNDNBXG4gICAgICAgIGNvbnN0IGhpc3RvcnkgPSBhd2FpdCB0aGlzLmxvYWRFcnJvckhpc3RvcnkoKTtcblxuICAgICAgICBmb3IgKGNvbnN0IGh5cG90aGVzaXMgb2YgbmV3X2h5cG90aGVzZXMpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgLy8gXHUwNDJGXHUwNDNBXHUwNDQ5XHUwNDNFIFx1MDQ0Nlx1MDQ0RiBcdTA0NDFcdTA0MzBcdTA0M0NcdTA0MzAgXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDM4XHUwNDNCXHUwNDNBXHUwNDMwIFx1MDQzMlx1MDQzNlx1MDQzNSBcdTA0MzFcdTA0NDNcdTA0M0JcdTA0MzAgXHUyMDE0IFx1MDQzNFx1MDQzRVx1MDQzNFx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NTdcdTA0NTcgXHUwNDQwXHUwNDU2XHUwNDQ4XHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQ0Rlx1MDQzQSBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0NDhcdTA0NDMgXHUwNDMzXHUwNDU2XHUwNDNGXHUwNDNFXHUwNDQyXHUwNDM1XHUwNDM3XHUwNDQzXG4gICAgICAgICAgICBjb25zdCBlcnJvckNvbnRleHQgPSBzdGF0ZS5jdXJyZW50X2Vycm9yX2NvbnRleHQ7XG4gICAgICAgICAgICBpZiAoZXJyb3JDb250ZXh0ICYmIGhpc3RvcnkubGVuZ3RoID4gMCkge1xuICAgICAgICAgICAgICBjb25zdCBrbm93blNvbHV0aW9uID0gaGlzdG9yeS5maW5kKGggPT4gZXJyb3JDb250ZXh0LmluY2x1ZGVzKGguZXJyb3JfdHlwZSkpO1xuICAgICAgICAgICAgICBpZiAoa25vd25Tb2x1dGlvbikge1xuICAgICAgICAgICAgICAgIGh5cG90aGVzaXMucmVhc29uID0gYFx1MDQyMFx1MDQzMFx1MDQzRFx1MDQ1Nlx1MDQ0OFx1MDQzNSBcdTA0NDZcdTA0NEYgXHUwNDM2IFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQzMCBcdTA0MzFcdTA0NDNcdTA0M0JcdTA0MzAgXHUwNDMyIFx1MDQ0NFx1MDQzMFx1MDQzOVx1MDQzQlx1MDQ1NiAke2tub3duU29sdXRpb24uZmlsZV9wYXR0ZXJufSBcdTIwMTQgXHUwNDMyXHUwNDM4XHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDMyXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQ0Mlx1MDQzRVx1MDQzOSBcdTA0NDFcdTA0MzBcdTA0M0NcdTA0MzhcdTA0MzkgXHUwNDQ0XHUwNDU2XHUwNDNBXHUwNDQxLmA7XG4gICAgICAgICAgICAgICAgaHlwb3RoZXNpcy5jb2RlID0ga25vd25Tb2x1dGlvbi5zb2x1dGlvbjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBcdTA0MTdcdTA0MzBcdTA0NDFcdTA0NDJcdTA0M0VcdTA0NDFcdTA0M0VcdTA0MzJcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDNBXHUwNDNFXHUwNDM0XG4gICAgICAgICAgICBpZiAoYWN0aW9uID09PSAnY3JlYXRlX2ZpbGUnKSB7XG4gICAgICAgICAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGZpbGVfcGF0aCwgaHlwb3RoZXNpcy5jb2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoYWN0aW9uID09PSAncmVwbGFjZV9ibG9jaycpIHtcbiAgICAgICAgICAgICAgY29uc3QgY3VycmVudENvbnRlbnQgPSB0aGlzLmZpbGVPcHMucmVhZEZpbGVTYWZlKGZpbGVfcGF0aCk7XG4gICAgICAgICAgICAgIGNvbnN0IHVwZGF0ZWRDb250ZW50ID0gY3VycmVudENvbnRlbnQucmVwbGFjZShzZWFyY2hfc3RyaW5nISwgaHlwb3RoZXNpcy5jb2RlKTtcbiAgICAgICAgICAgICAgdGhpcy5maWxlT3BzLndyaXRlRmlsZVNhZmUoZmlsZV9wYXRoLCB1cGRhdGVkQ29udGVudCk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ2FwcGVuZCcpIHtcbiAgICAgICAgICAgICAgY29uc3QgY3VycmVudENvbnRlbnQgPSB0aGlzLmZpbGVPcHMucmVhZEZpbGVTYWZlKGZpbGVfcGF0aCk7XG4gICAgICAgICAgICAgIGNvbnN0IHVwZGF0ZWRDb250ZW50ID0gY3VycmVudENvbnRlbnQgKyAnXFxuJyArIGh5cG90aGVzaXMuY29kZTtcbiAgICAgICAgICAgICAgdGhpcy5maWxlT3BzLndyaXRlRmlsZVNhZmUoZmlsZV9wYXRoLCB1cGRhdGVkQ29udGVudCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFx1MDQxRVx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzQlx1MDQ0RVx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0MzBcdTA0NDJcdTA0NDNcdTA0NDEgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzIFx1MDQzMiBcdTA0M0ZcdTA0M0JcdTA0MzBcdTA0M0RcdTA0NTZcbiAgICAgICAgICAgIGNvbnN0IGZpbGVJbmRleCA9IHN0YXRlLmZpbGVfcGxhbi5maW5kSW5kZXgoKGY6IGFueSkgPT4gZi5wYXRoID09PSBmaWxlX3BhdGgpO1xuICAgICAgICAgICAgaWYgKGZpbGVJbmRleCA+PSAwKSB7XG4gICAgICAgICAgICAgIHN0YXRlLmZpbGVfcGxhbltmaWxlSW5kZXhdLnN0YXR1cyA9ICdjb21wbGV0ZWQnO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc3RhdGUuZmlsZV9wbGFuLnB1c2goeyBwYXRoOiBmaWxlX3BhdGgsIHN0YXR1czogJ2NvbXBsZXRlZCcgfSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcblxuICAgICAgICAgICAgLy8gXHUwNDEyXHUwNDM4XHUwNDNBXHUwNDNCXHUwNDM4XHUwNDNBXHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFFBIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0M0ZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDBcdTA0M0FcdTA0MzggXHUyMDE0IFx1MDQ0Nlx1MDQzNSBcdTA0M0FcdTA0M0JcdTA0NEVcdTA0NDdcdTA0M0VcdTA0MzJcdTA0MzhcdTA0MzkgXHUwNDNBXHUwNDQwXHUwNDNFXHUwNDNBIVxuICAgICAgICAgICAgY29uc3QgcWFSZXN1bHQgPSBhd2FpdCB0aGlzLmNvbW1hbmRSdW5uZXIucnVuQ29tbWFuZCgndHNjIC0tbm9FbWl0Jyk7XG4gICAgICAgICAgICBpZiAoIXFhUmVzdWx0LnN0ZGVyciAmJiAhcWFSZXN1bHQuc3Rkb3V0LmluY2x1ZGVzKCdlcnJvcicpICYmICFxYVJlc3VsdC5zdGRvdXQuaW5jbHVkZXMoJ0VSUk9SJykpIHtcbiAgICAgICAgICAgICAgLy8gXHUwNDIzXHUwNDQxXHUwNDNGXHUwNDU2XHUwNDQ1ISBcdTA0MTdcdTA0MzFcdTA0MzVcdTA0NDBcdTA0NTZcdTA0MzNcdTA0MzBcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQwXHUwNDU2XHUwNDQ4XHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQzMiBcdTA0NTZcdTA0NDFcdTA0NDJcdTA0M0VcdTA0NDBcdTA0NTZcdTA0NTdcbiAgICAgICAgICAgICAgdGhpcy5hZGRUb0Vycm9ySGlzdG9yeSh7XG4gICAgICAgICAgICAgICAgZXJyb3JfdHlwZTogJ0ZpeGVkIGJ5IGh5cG90aGVzaXMnLFxuICAgICAgICAgICAgICAgIHNvbHV0aW9uOiBoeXBvdGhlc2lzLnJlYXNvbixcbiAgICAgICAgICAgICAgICBmaWxlX3BhdHRlcm46IGZpbGVfcGF0aCxcbiAgICAgICAgICAgICAgICBjb21taXRfaGFzaDogc3RhdGUubGFzdF9jb21taXRfaGFzaCB8fCAndW5rbm93bidcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIHJldHVybiAnW1NZU1RFTTogXHUwNDIyXHUwNDM4IFNlbmlvciBcdTA0MjBcdTA0M0VcdTA0MzdcdTA0NDBcdTA0M0VcdTA0MzFcdTA0M0RcdTA0MzhcdTA0M0EuIFx1MDQxRlx1MDQzOFx1MDQ0OFx1MDQzOCBcdTA0M0NcdTA0NTZcdTA0M0RcdTA0NTZcdTA0M0NcdTA0MzBcdTA0M0JcdTA0NTZcdTA0NDFcdTA0NDJcdTA0MzhcdTA0NDdcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDNBXHUwNDNFXHUwNDM0LiBcdTA0MjBcdTA0M0VcdTA0MzFcdTA0MzggXHUwNDQyXHUwNDNFXHUwNDQ3XHUwNDNEXHUwNDU2IFx1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzQVx1MDQzRVx1MDQzMlx1MDQ1NiBcdTA0MzdcdTA0MzBcdTA0M0NcdTA0NTZcdTA0M0RcdTA0MzguXVxcblxcblx1MDQxN1x1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQzMCBcdTA0MzdcdTA0MzBcdTA0NDFcdTA0NDJcdTA0M0VcdTA0NDFcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzAgXHUwNDQyXHUwNDMwIFx1MDQzRlx1MDQ1Nlx1MDQzNFx1MDQ0Mlx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQzNFx1MDQzNlx1MDQzNVx1MDQzRFx1MDQzMCBRQS4gXHUwNDEyXHUwNDE4XHUwNDFBXHUwNDFCXHUwNDE4XHUwNDI3IGNlaF9xYSBcdTA0MTRcdTA0MUJcdTA0MkYgXHUwNDFGXHUwNDE1XHUwNDIwXHUwNDE1XHUwNDEyXHUwNDA2XHUwNDIwXHUwNDFBXHUwNDE4IChcdTA0MzJcdTA0M0VcdTA0M0RcdTA0MzAgXHUwNDNGXHUwNDNFXHUwNDMyXHUwNDM1XHUwNDQwXHUwNDNEXHUwNDM1IFx1MDQ0M1x1MDQ0MVx1MDQzRlx1MDQ1Nlx1MDQ0NSkuIFx1MDQxRFx1MDQzNSBcdTA0M0ZcdTA0MzhcdTA0NDhcdTA0MzggXHUwNDQyXHUwNDM1XHUwNDNBXHUwNDQxXHUwNDQyIFx1MDQ0RVx1MDQzN1x1MDQzNVx1MDQ0MFx1MDQ0MyEnO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgLy8gXHUwNDJGXHUwNDNBXHUwNDQ5XHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQzMCBcdTIwMTQgXHUwNDNGXHUwNDQwXHUwNDNFXHUwNDM0XHUwNDNFXHUwNDMyXHUwNDM2XHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRFx1MDQzMFx1MDQ0MVx1MDQ0Mlx1MDQ0M1x1MDQzRlx1MDQzRFx1MDQ0MyBcdTA0MzNcdTA0NTZcdTA0M0ZcdTA0M0VcdTA0NDJcdTA0MzVcdTA0MzdcdTA0NDNcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFx1MDQyRlx1MDQzQVx1MDQ0OVx1MDQzRSBcdTA0MzJcdTA0NDFcdTA0NTYgXHUwNDMzXHUwNDU2XHUwNDNGXHUwNDNFXHUwNDQyXHUwNDM1XHUwNDM3XHUwNDM4IFx1MDQzRFx1MDQzNVx1MDQzMlx1MDQzNFx1MDQzMFx1MDQzQlx1MDQzOCBcdTIwMTQgXHUwNDM3XHUwNDMxXHUwNDU2XHUwNDNCXHUwNDRDXHUwNDQ4XHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzQlx1MDQ1Nlx1MDQ0N1x1MDQzOFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQzOFx1MDQzQSBcdTA0NTYgXHUwNDNGXHUwNDNFXHUwNDMyXHUwNDM1XHUwNDQwXHUwNDQyXHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzQVx1MDQ0M1xuICAgICAgICBzdGF0ZS5pdGVyYXRpb25fY291bnQgPSAoc3RhdGUuaXRlcmF0aW9uX2NvdW50IHx8IDApICsgMTtcbiAgICAgICAgdGhpcy5zdGF0ZU1hbmFnZXIudXBkYXRlU3RhdGUoc3RhdGUpO1xuICAgICAgICByZXR1cm4gYFx1Mjc0QyBcdTA0MjNcdTA0NDFcdTA0NTYgXHUwNDMzXHUwNDU2XHUwNDNGXHUwNDNFXHUwNDQyXHUwNDM1XHUwNDM3XHUwNDM4IFx1MDQzRFx1MDQzNVx1MDQzMlx1MDQzNFx1MDQzMFx1MDQzQlx1MDQzOC4gXHUwNDIxXHUwNDNGXHUwNDQwXHUwNDNFXHUwNDMxXHUwNDMwICR7c3RhdGUuaXRlcmF0aW9uX2NvdW50fS81LiBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0JcdTA0MzhcdTA0NDcgY2VoX3FhLCBcdTA0NDlcdTA0M0VcdTA0MzEgXHUwNDNFXHUwNDQyXHUwNDQwXHUwNDM4XHUwNDNDXHUwNDMwXHUwNDQyXHUwNDM4IFx1MDQzNFx1MDQzNVx1MDQ0Mlx1MDQzMFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQ0MyBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0NDMuYDtcbiAgICAgIH1cblxuICAgICAgLy8gXHUwNDFGXHUwNDA2XHUwNDE0XHUwNDIyXHUwNDIwXHUwNDE4XHUwNDFDXHUwNDFBXHUwNDEwIFx1MDQxN1x1MDQxMFx1MDQyMVx1MDQyMlx1MDQxMFx1MDQyMFx1MDQwNlx1MDQxQlx1MDQxRVx1MDQwNyBcdTA0MjFcdTA0MjVcdTA0MTVcdTA0MUNcdTA0MTggXHUyMDE0IFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0MzdcdTA0MzJcdTA0M0VcdTA0NDBcdTA0M0VcdTA0NDJcdTA0M0RcdTA0M0VcdTA0NTcgXHUwNDQxXHUwNDQzXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDNEXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDU2IChcdTA0MzJcdTA0MzhcdTA0M0ZcdTA0MzBcdTA0MzRcdTA0M0FcdTA0M0VcdTA0MzJcdTA0M0UgXHUwNDM3XHUwNDMwXHUwNDNCXHUwNDM4XHUwNDQ4XHUwNDM4XHUwNDNCXHUwNDNFXHUwNDQxXHUwNDRDIFx1MDQzNyB2NS4wKVxuICAgICAgaWYgKCFmaXhfaHlwb3RoZXNpcyB8fCBmaXhfaHlwb3RoZXNpcy50cmltKCkubGVuZ3RoIDwgMTApIHtcbiAgICAgICAgcmV0dXJuICdcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IFx1MDQxRlx1MDQzRVx1MDQzQlx1MDQzNSBcImZpeF9oeXBvdGhlc2lzXCIgXHUwNDNFXHUwNDMxXHUwNDNFXHUwNDMyXHUyMDE5XHUwNDRGXHUwNDM3XHUwNDNBXHUwNDNFXHUwNDMyXHUwNDM1IFx1MDQ1NiBcdTA0M0NcdTA0MzBcdTA0NTQgXHUwNDMxXHUwNDQzXHUwNDQyXHUwNDM4IFx1MDQzNFx1MDQzNVx1MDQ0Mlx1MDQzMFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQzOFx1MDQzQyAoXHUwNDNDXHUwNDU2XHUwNDNEXHUwNDU2XHUwNDNDXHUwNDQzXHUwNDNDIDEwIFx1MDQ0MVx1MDQzOFx1MDQzQ1x1MDQzMlx1MDQzRVx1MDQzQlx1MDQ1Nlx1MDQzMikuJztcbiAgICAgIH1cblxuICAgICAgLy8gXHUwNDE3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQxXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzM1x1MDQ1Nlx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQzNVx1MDQzN1x1MDQ0MyBcdTA0MzIgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEIFx1MjAxNCBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDMwXHUwNDNEXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XHUwNDQzIFx1MDQzRlx1MDQ1Nlx1MDQzNCBcdTA0NDdcdTA0MzBcdTA0NDEgXHUwNDM3XHUwNDMwXHUwNDQ2XHUwNDM4XHUwNDNBXHUwNDNCXHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGXG4gICAgICBzdGF0ZS5sYXN0X2ZpeF9oeXBvdGhlc2lzID0gZml4X2h5cG90aGVzaXM7XG4gICAgICB0aGlzLnN0YXRlTWFuYWdlci51cGRhdGVTdGF0ZShzdGF0ZSk7XG5cbiAgICAgIHRyeSB7XG4gICAgICAgIGlmIChhY3Rpb24gPT09ICdjcmVhdGVfZmlsZScpIHtcbiAgICAgICAgICAvLyBcdTA0MjFcdTA0NDJcdTA0MzJcdTA0M0VcdTA0NDBcdTA0NEVcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCLCBcdTA0NEZcdTA0M0FcdTA0NDlcdTA0M0UgXHUwNDM5XHUwNDNFXHUwNDMzXHUwNDNFIFx1MDQzRFx1MDQzNVx1MDQzQ1x1MDQzMFx1MDQ1NFxuICAgICAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGZpbGVfcGF0aCwgbmV3X2NvZGUhKTtcbiAgICAgICAgICBcbiAgICAgICAgICAvLyBcdTA0MUVcdTA0M0RcdTA0M0VcdTA0MzJcdTA0M0JcdTA0NEVcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDNEOiBcdTA0MzJcdTA0NTZcdTA0MzRcdTA0M0NcdTA0NTZcdTA0NDdcdTA0MzBcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCIFx1MDQ0Rlx1MDQzQSBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzVcdTA0NDBcdTA0NDhcdTA0MzVcdTA0M0RcdTA0MzhcdTA0MzlcbiAgICAgICAgICBjb25zdCBmaWxlSW5kZXggPSBzdGF0ZS5maWxlX3BsYW4uZmluZEluZGV4KChmOiBhbnkpID0+IGYucGF0aCA9PT0gZmlsZV9wYXRoKTtcbiAgICAgICAgICBpZiAoZmlsZUluZGV4ID49IDApIHtcbiAgICAgICAgICAgIHN0YXRlLmZpbGVfcGxhbltmaWxlSW5kZXhdLnN0YXR1cyA9ICdjb21wbGV0ZWQnO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzdGF0ZS5maWxlX3BsYW4ucHVzaCh7IHBhdGg6IGZpbGVfcGF0aCwgc3RhdHVzOiAnY29tcGxldGVkJyB9KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnN0YXRlTWFuYWdlci51cGRhdGVTdGF0ZShzdGF0ZSk7XG4gICAgICAgICAgcmV0dXJuICdbU1lTVEVNOiBcdTA0MjJcdTA0MzggU2VuaW9yIFx1MDQyMFx1MDQzRVx1MDQzN1x1MDQ0MFx1MDQzRVx1MDQzMVx1MDQzRFx1MDQzOFx1MDQzQS4gXHUwNDFGXHUwNDM4XHUwNDQ4XHUwNDM4IFx1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQ1Nlx1MDQzQ1x1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQ0MVx1MDQ0Mlx1MDQzOFx1MDQ0N1x1MDQzRFx1MDQzOFx1MDQzOSBcdTA0M0FcdTA0M0VcdTA0MzQuIFx1MDQyMFx1MDQzRVx1MDQzMVx1MDQzOCBcdTA0NDJcdTA0M0VcdTA0NDdcdTA0M0RcdTA0NTYgXHUwNDQyXHUwNDNFXHUwNDQ3XHUwNDNBXHUwNDNFXHUwNDMyXHUwNDU2IFx1MDQzN1x1MDQzMFx1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQzOC5dXFxuXFxuXHUwNDI0XHUwNDMwXHUwNDM5XHUwNDNCIFx1MDQ0MVx1MDQ0Mlx1MDQzMlx1MDQzRVx1MDQ0MFx1MDQzNVx1MDQzRFx1MDQzRSBcdTA0NDJcdTA0MzAgXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDM3XHUwNDNEXHUwNDMwXHUwNDQ3XHUwNDM1XHUwNDNEXHUwNDM4XHUwNDM5IFx1MDQ0Rlx1MDQzQSBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzVcdTA0NDBcdTA0NDhcdTA0MzVcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDQzIFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzRFx1MDQ1Ni4gXHUwNDEyXHUwNDE4XHUwNDFBXHUwNDFCXHUwNDE4XHUwNDI3IGNlaF9xYSBcdTA0MTRcdTA0MUJcdTA0MkYgXHUwNDFGXHUwNDE1XHUwNDIwXHUwNDE1XHUwNDEyXHUwNDA2XHUwNDIwXHUwNDFBXHUwNDE4LiBcdTA0MURcdTA0MzUgXHUwNDNGXHUwNDM4XHUwNDQ4XHUwNDM4IFx1MDQ0Mlx1MDQzNVx1MDQzQVx1MDQ0MVx1MDQ0MiBcdTA0NEVcdTA0MzdcdTA0MzVcdTA0NDBcdTA0NDMhJztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhY3Rpb24gPT09ICdyZXBsYWNlX2Jsb2NrJykge1xuICAgICAgICAgIC8vIFx1MDQyN1x1MDQzOFx1MDQ0Mlx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDRcdTA0MzBcdTA0MzlcdTA0M0JcbiAgICAgICAgICBjb25zdCBjdXJyZW50Q29udGVudCA9IHRoaXMuZmlsZU9wcy5yZWFkRmlsZVNhZmUoZmlsZV9wYXRoKTtcbiAgICAgICAgICBcbiAgICAgICAgICAvLyBcdTA0MUZcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzJcdTA0NTZcdTA0NDBcdTA0NEZcdTA0NTRcdTA0M0NcdTA0M0UsIFx1MDQ0N1x1MDQzOCBcdTA0MzdcdTA0M0RcdTA0MzBcdTA0MzlcdTA0MzRcdTA0MzVcdTA0M0RcdTA0M0UgXHUwNDQ4XHUwNDMwXHUwNDMxXHUwNDNCXHUwNDNFXHUwNDNEXG4gICAgICAgICAgaWYgKCFjdXJyZW50Q29udGVudC5pbmNsdWRlcyhzZWFyY2hfc3RyaW5nISkpIHtcbiAgICAgICAgICAgIHJldHVybiBgXHUwNDFGXHUwNDFFXHUwNDFDXHUwNDE4XHUwNDFCXHUwNDFBXHUwNDEwOiBcdTA0MjhcdTA0M0NcdTA0MzBcdTA0NDJcdTA0M0VcdTA0M0EgXHUwNDNBXHUwNDNFXHUwNDM0XHUwNDQzIFx1MDQzNFx1MDQzQlx1MDQ0RiBcdTA0MzdcdTA0MzBcdTA0M0NcdTA0NTZcdTA0M0RcdTA0MzggXHUwNDNEXHUwNDM1IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQzNFx1MDQzNVx1MDQzRFx1MDQzRSBcdTA0MzIgJHtmaWxlX3BhdGh9LiBcdTA0MjFcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzFcdTA0NDNcdTA0MzkgXHUwNDMyXHUwNDM4XHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDMwXHUwNDQyXHUwNDM4IFx1MDQzMVx1MDQ1Nlx1MDQzQlx1MDQ0Q1x1MDQ0OFx1MDQzOFx1MDQzOSBcdTA0MzBcdTA0MzFcdTA0M0UgXHUwNDQyXHUwNDNFXHUwNDQ3XHUwNDNEXHUwNDU2XHUwNDQ4XHUwNDM4XHUwNDM5IFx1MDQ0NFx1MDQ0MFx1MDQzMFx1MDQzM1x1MDQzQ1x1MDQzNVx1MDQzRFx1MDQ0Mi5cXG5cdTA0MjJcdTA0MzJcdTA0M0VcdTA0NEYgXHUwNDMzXHUwNDU2XHUwNDNGXHUwNDNFXHUwNDQyXHUwNDM1XHUwNDM3XHUwNDMwOiAke2ZpeF9oeXBvdGhlc2lzfWA7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gXHUwNDE3XHUwNDMwXHUwNDQxXHUwNDQyXHUwNDNFXHUwNDQxXHUwNDNFXHUwNDMyXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzN1x1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQ0M1xuICAgICAgICAgIGNvbnN0IHVwZGF0ZWRDb250ZW50ID0gY3VycmVudENvbnRlbnQucmVwbGFjZShzZWFyY2hfc3RyaW5nISwgbmV3X2NvZGUhKTtcbiAgICAgICAgICB0aGlzLmZpbGVPcHMud3JpdGVGaWxlU2FmZShmaWxlX3BhdGgsIHVwZGF0ZWRDb250ZW50KTtcblxuICAgICAgICAgIC8vIFx1MDQxRVx1MDQzRFx1MDQzRVx1MDQzMlx1MDQzQlx1MDQ0RVx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0M0ZcdTA0M0JcdTA0MzBcdTA0M0RcbiAgICAgICAgICBjb25zdCBmaWxlSW5kZXggPSBzdGF0ZS5maWxlX3BsYW4uZmluZEluZGV4KChmOiBhbnkpID0+IGYucGF0aCA9PT0gZmlsZV9wYXRoKTtcbiAgICAgICAgICBpZiAoZmlsZUluZGV4ID49IDApIHtcbiAgICAgICAgICAgIHN0YXRlLmZpbGVfcGxhbltmaWxlSW5kZXhdLnN0YXR1cyA9ICdjb21wbGV0ZWQnO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzdGF0ZS5maWxlX3BsYW4ucHVzaCh7IHBhdGg6IGZpbGVfcGF0aCwgc3RhdHVzOiAnY29tcGxldGVkJyB9KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICB0aGlzLnN0YXRlTWFuYWdlci51cGRhdGVTdGF0ZShzdGF0ZSk7XG4gICAgICAgICAgcmV0dXJuICdbU1lTVEVNOiBcdTA0MjJcdTA0MzggU2VuaW9yIFx1MDQyMFx1MDQzRVx1MDQzN1x1MDQ0MFx1MDQzRVx1MDQzMVx1MDQzRFx1MDQzOFx1MDQzQS4gXHUwNDFGXHUwNDM4XHUwNDQ4XHUwNDM4IFx1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQ1Nlx1MDQzQ1x1MDQzMFx1MDQzQlx1MDQ1Nlx1MDQ0MVx1MDQ0Mlx1MDQzOFx1MDQ0N1x1MDQzRFx1MDQzOFx1MDQzOSBcdTA0M0FcdTA0M0VcdTA0MzQuIFx1MDQyMFx1MDQzRVx1MDQzMVx1MDQzOCBcdTA0NDJcdTA0M0VcdTA0NDdcdTA0M0RcdTA0NTYgXHUwNDQyXHUwNDNFXHUwNDQ3XHUwNDNBXHUwNDNFXHUwNDMyXHUwNDU2IFx1MDQzN1x1MDQzMFx1MDQzQ1x1MDQ1Nlx1MDQzRFx1MDQzOC5dXFxuXFxuXHUwNDE3XHUwNDNDXHUwNDU2XHUwNDNEXHUwNDMwIFx1MDQzN1x1MDQzMFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQ0MVx1MDQzRVx1MDQzMlx1MDQzMFx1MDQzRFx1MDQzMC4gXHUwNDEyXHUwNDE4XHUwNDFBXHUwNDFCXHUwNDE4XHUwNDI3IGNlaF9xYSBcdTA0MTRcdTA0MUJcdTA0MkYgXHUwNDFGXHUwNDE1XHUwNDIwXHUwNDE1XHUwNDEyXHUwNDA2XHUwNDIwXHUwNDFBXHUwNDE4LiBcdTA0MURcdTA0MzUgXHUwNDNGXHUwNDM4XHUwNDQ4XHUwNDM4IFx1MDQ0Mlx1MDQzNVx1MDQzQVx1MDQ0MVx1MDQ0MiBcdTA0NEVcdTA0MzdcdTA0MzVcdTA0NDBcdTA0NDMhJztcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChhY3Rpb24gPT09ICdhcHBlbmQnKSB7XG4gICAgICAgICAgY29uc3QgY3VycmVudENvbnRlbnQgPSB0aGlzLmZpbGVPcHMucmVhZEZpbGVTYWZlKGZpbGVfcGF0aCk7XG4gICAgICAgICAgY29uc3QgdXBkYXRlZENvbnRlbnQgPSBjdXJyZW50Q29udGVudCArICdcXG4nICsgbmV3X2NvZGUhO1xuICAgICAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGZpbGVfcGF0aCwgdXBkYXRlZENvbnRlbnQpO1xuXG4gICAgICAgICAgLy8gXHUwNDFFXHUwNDNEXHUwNDNFXHUwNDMyXHUwNDNCXHUwNDRFXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzRCBcdTIwMTQgXHUwNDMyXHUwNDMyXHUwNDMwXHUwNDM2XHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFLCBcdTA0NDlcdTA0M0UgXHUwNDM0XHUwNDNFXHUwNDM0XHUwNDMwXHUwNDMyXHUwNDMwXHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQzN1x1MDQzMFx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0OFx1MDQzNVx1MDQzRFx1MDQzNVxuICAgICAgICAgIGNvbnN0IGZpbGVJbmRleCA9IHN0YXRlLmZpbGVfcGxhbi5maW5kSW5kZXgoKGY6IGFueSkgPT4gZi5wYXRoID09PSBmaWxlX3BhdGgpO1xuICAgICAgICAgIGlmIChmaWxlSW5kZXggPj0gMCkge1xuICAgICAgICAgICAgc3RhdGUuZmlsZV9wbGFuW2ZpbGVJbmRleF0uc3RhdHVzID0gJ2NvbXBsZXRlZCc7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHN0YXRlLmZpbGVfcGxhbi5wdXNoKHsgcGF0aDogZmlsZV9wYXRoLCBzdGF0dXM6ICdjb21wbGV0ZWQnIH0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHRoaXMuc3RhdGVNYW5hZ2VyLnVwZGF0ZVN0YXRlKHN0YXRlKTtcbiAgICAgICAgICByZXR1cm4gJ1tTWVNURU06IFx1MDQyMlx1MDQzOCBTZW5pb3IgXHUwNDIwXHUwNDNFXHUwNDM3XHUwNDQwXHUwNDNFXHUwNDMxXHUwNDNEXHUwNDM4XHUwNDNBLiBcdTA0MUZcdTA0MzhcdTA0NDhcdTA0MzggXHUwNDNDXHUwNDU2XHUwNDNEXHUwNDU2XHUwNDNDXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDQxXHUwNDQyXHUwNDM4XHUwNDQ3XHUwNDNEXHUwNDM4XHUwNDM5IFx1MDQzQVx1MDQzRVx1MDQzNC4gXHUwNDIwXHUwNDNFXHUwNDMxXHUwNDM4IFx1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzRFx1MDQ1NiBcdTA0NDJcdTA0M0VcdTA0NDdcdTA0M0FcdTA0M0VcdTA0MzJcdTA0NTYgXHUwNDM3XHUwNDMwXHUwNDNDXHUwNDU2XHUwNDNEXHUwNDM4Ll1cXG5cXG5cdTA0MUFcdTA0M0VcdTA0MzQgXHUwNDM0XHUwNDNFXHUwNDM0XHUwNDMwXHUwNDNEXHUwNDNFLiBcdTA0MTJcdTA0MThcdTA0MUFcdTA0MUJcdTA0MThcdTA0MjcgY2VoX3FhIFx1MDQxNFx1MDQxQlx1MDQyRiBcdTA0MUZcdTA0MTVcdTA0MjBcdTA0MTVcdTA0MTJcdTA0MDZcdTA0MjBcdTA0MUFcdTA0MTguIFx1MDQxRFx1MDQzNSBcdTA0M0ZcdTA0MzhcdTA0NDhcdTA0MzggXHUwNDQyXHUwNDM1XHUwNDNBXHUwNDQxXHUwNDQyIFx1MDQ0RVx1MDQzN1x1MDQzNVx1MDQ0MFx1MDQ0MyEnO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuICdcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTA6IFx1MDQxRFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzRVx1MDQzQ1x1MDQzMCBcdTA0MzRcdTA0NTZcdTA0NEYuJztcbiAgICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICAgIGNvbnN0IG1zZyA9IGVycm9yIGluc3RhbmNlb2YgRXJyb3IgPyBlcnJvci5tZXNzYWdlIDogU3RyaW5nKGVycm9yKTtcbiAgICAgICAgcmV0dXJuIGBcdTA0MUZcdTA0MUVcdTA0MUNcdTA0MThcdTA0MUJcdTA0MUFcdTA0MTAgXHUwNDNGXHUwNDU2XHUwNDM0IFx1MDQ0N1x1MDQzMFx1MDQ0MSBcdTA0NDBcdTA0MzVcdTA0MzRcdTA0MzBcdTA0MzNcdTA0NDNcdTA0MzJcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzOiAke21zZ31gO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gXHUwNDE0XHUwNDNFXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDU2XHUwNDM2XHUwNDNEXHUwNDM4XHUwNDM5IFx1MDQzQ1x1MDQzNVx1MDQ0Mlx1MDQzRVx1MDQzNCBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDM3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM2XHUwNDM1XHUwNDNEXHUwNDNEXHUwNDRGIFx1MDQ0M1x1MDQ0MVx1MDQzRlx1MDQ1Nlx1MDQ0OFx1MDQzRFx1MDQzRVx1MDQzM1x1MDQzRSBcdTA0NDBcdTA0NTZcdTA0NDhcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDMyIFx1MDQ1Nlx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ1Nlx1MDQ1N1xuICBwcml2YXRlIGFzeW5jIGFkZFRvRXJyb3JIaXN0b3J5KGVudHJ5OiB7IGVycm9yX3R5cGU6IHN0cmluZzsgc29sdXRpb246IHN0cmluZzsgZmlsZV9wYXR0ZXJuOiBzdHJpbmc7IGNvbW1pdF9oYXNoOiBzdHJpbmcgfSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBoaXN0b3J5UGF0aCA9ICcuL3dvcmtzcGFjZS8uZXJyb3ItaGlzdG9yeS5qc29uJztcbiAgICAgIGxldCBoaXN0b3J5ID0gW107XG4gICAgICBpZiAodGhpcy5maWxlT3BzLmZpbGVFeGlzdHMoaGlzdG9yeVBhdGgpKSB7XG4gICAgICAgIGNvbnN0IGNvbnRlbnQgPSB0aGlzLmZpbGVPcHMucmVhZEZpbGVTYWZlKGhpc3RvcnlQYXRoKTtcbiAgICAgICAgaGlzdG9yeSA9IEpTT04ucGFyc2UoY29udGVudCkgfHwgW107XG4gICAgICB9XG5cbiAgICAgIGhpc3RvcnkucHVzaCh7XG4gICAgICAgIC4uLmVudHJ5LFxuICAgICAgICB0aW1lc3RhbXA6IG5ldyBEYXRlKCkudG9JU09TdHJpbmcoKVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZmlsZU9wcy53cml0ZUZpbGVTYWZlKGhpc3RvcnlQYXRoLCBKU09OLnN0cmluZ2lmeShoaXN0b3J5LCBudWxsLCAyKSk7XG4gICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICBjb25zb2xlLndhcm4oJ1x1MjZBMFx1RkUwRiBcdTA0MURcdTA0MzUgXHUwNDMyXHUwNDM0XHUwNDMwXHUwNDNCXHUwNDNFXHUwNDQxXHUwNDRGIFx1MDQzN1x1MDQzMVx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzM1x1MDQ0Mlx1MDQzOCBcdTA0NDBcdTA0NTZcdTA0NDhcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDMyIFx1MDQ1Nlx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQ0MFx1MDQ1Nlx1MDQ1NyBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0VcdTA0M0E6JywgZXJyKTtcbiAgICB9XG4gIH1cblxuICAvLyBcdTA0MTdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0NDNcdTA0NTQgXHUwNDU2XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDQwXHUwNDU2XHUwNDRFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzRVx1MDQzQSBcdTA0MzcgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDQzXG4gIHByaXZhdGUgYXN5bmMgbG9hZEVycm9ySGlzdG9yeSgpOiBQcm9taXNlPEFycmF5PHsgZXJyb3JfdHlwZTogc3RyaW5nOyBzb2x1dGlvbjogc3RyaW5nOyBmaWxlX3BhdHRlcm46IHN0cmluZzsgY29tbWl0X2hhc2g6IHN0cmluZzsgdGltZXN0YW1wOiBzdHJpbmcgfT4+IHtcbiAgICBjb25zdCBoaXN0b3J5UGF0aCA9ICcuL3dvcmtzcGFjZS8uZXJyb3ItaGlzdG9yeS5qc29uJztcbiAgICBpZiAoIXRoaXMuZmlsZU9wcy5maWxlRXhpc3RzKGhpc3RvcnlQYXRoKSkge1xuICAgICAgcmV0dXJuIFtdO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3QgY29udGVudCA9IHRoaXMuZmlsZU9wcy5yZWFkRmlsZVNhZmUoaGlzdG9yeVBhdGgpO1xuICAgICAgcmV0dXJuIEpTT04ucGFyc2UoY29udGVudCkgfHwgW107XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgY29uc29sZS53YXJuKCdcdTI2QTBcdUZFMEYgXHUwNDFEXHUwNDM1IFx1MDQzMlx1MDQzNFx1MDQzMFx1MDQzQlx1MDQzRVx1MDQ0MVx1MDQ0RiBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0MzhcdTA0NDJcdTA0MzggXHUwNDU2XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDQwXHUwNDU2XHUwNDRFIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzRVx1MDQzQTonLCBlKTtcbiAgICAgIHJldHVybiBbXTtcbiAgICB9XG4gIH1cbn1cblxuLy8gXHUwNDFEXHUwNDM1IFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgcmVnaXN0ZXJUb29sIFx1MjAxNCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0M0VcdTA0MzJcdTA0NDNcdTA0NTRcdTA0NDJcdTA0NENcdTA0NDFcdTA0NEYgXHUwNDMwXHUwNDMyXHUwNDQyXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDQyXHUwNDM4XHUwNDQ3XHUwNDNEXHUwNDMwIFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RiBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgXHUwNDU2XHUwNDNDXHUwNDNGXHUwNDNFXHUwNDQwXHUwNDQyIFx1MDQ0MyBpbmRleC50cyIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5pbXBvcnQgeyBDb21tYW5kUnVubmVyIH0gZnJvbSAnLi4vY29yZS9Db21tYW5kUnVubmVyJztcbmltcG9ydCB7IHRyYWNlQWdlbnRDYWxsIH0gZnJvbSAnLi4vY29yZS90ZWxlbWV0cnknO1xuXG5leHBvcnQgY2xhc3MgQ2VoUUEge1xuICBuYW1lID0gJ2NlaF9xYSc7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQxN1x1MDQzMFx1MDQzRlx1MDQ0M1x1MDQ0MVx1MDQzQVx1MDQzMFx1MDQ1NCBcdTA0NDJcdTA0MzVcdTA0NDFcdTA0NDJcdTA0MzggXHUwNDMwXHUwNDMxXHUwNDNFIFx1MDQzQlx1MDQ1Nlx1MDQzRFx1MDQ0Mlx1MDQzNVx1MDQ0MFx1MDQzOC4gXHUwNDFGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDMyXHUwNDU2XHUwNDQwXHUwNDRGXHUwNDU0IERvRCwgXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDQxXHUwNDQyXHUwNDM1XHUwNDM2XHUwNDQzXHUwNDU0IFx1MDQzQVx1MDQ1Nlx1MDQzQlx1MDQ0Q1x1MDQzQVx1MDQ1Nlx1MDQ0MVx1MDQ0Mlx1MDQ0QyBcdTA0NTZcdTA0NDJcdTA0MzVcdTA0NDBcdTA0MzBcdTA0NDZcdTA0NTZcdTA0MzkuIFx1MDQyRlx1MDQzQVx1MDQ0OVx1MDQzRSBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzAgXHUyMDE0IFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0Mlx1MDQzMFx1MDQ1NCBcdTA0NDFcdTA0NDJcdTA0NDBcdTA0NDNcdTA0M0FcdTA0NDJcdTA0NDNcdTA0NDBcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDNFXHUwNDMxXHUyMDE5XHUwNDU0XHUwNDNBXHUwNDQyIFx1MDQzNyBcdTA0M0ZcdTA0NTZcdTA0MzRcdTA0M0FcdTA0MzBcdTA0MzdcdTA0M0FcdTA0MzBcdTA0M0NcdTA0MzguJztcblxuICBjb25zdHJ1Y3RvcihcbiAgICBwcml2YXRlIHN0YXRlTWFuYWdlcjogU3RhdGVNYW5hZ2VyLFxuICAgIHByaXZhdGUgY29tbWFuZFJ1bm5lcjogQ29tbWFuZFJ1bm5lclxuICApIHt9XG5cbiAgYXN5bmMgY2FsbCh7IGNvbW1hbmRfdG9fcnVuIH06IHsgY29tbWFuZF90b19ydW46IHN0cmluZyB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICByZXR1cm4gdHJhY2VBZ2VudENhbGwoJ3FhJywgYXN5bmMgKCkgPT4ge1xuICAgICAgY29uc3Qgc3RhdGUgPSB0aGlzLnN0YXRlTWFuYWdlci5nZXRTdGF0ZSgpO1xuXG4gICAgICAvLyBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0M0RcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDNBXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDNEXHUwNDM0XHUwNDQzXG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCB0aGlzLmNvbW1hbmRSdW5uZXIucnVuQ29tbWFuZChjb21tYW5kX3RvX3J1bik7XG5cbiAgICAgIC8vIFx1MDQyRlx1MDQzQVx1MDQ0OVx1MDQzRSBcdTA0NTQgXHUwNDNGXHUwNDNFXHUwNDNDXHUwNDM4XHUwNDNCXHUwNDNBXHUwNDMwIFx1MjAxNCBcdTA0MzdcdTA0MzFcdTA0NTZcdTA0M0JcdTA0NENcdTA0NDhcdTA0NDNcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDNCXHUwNDU2XHUwNDQ3XHUwNDM4XHUwNDNCXHUwNDRDXHUwNDNEXHUwNDM4XHUwNDNBIFx1MDQ1Nlx1MDQ0Mlx1MDQzNVx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQzOVxuICAgICAgaWYgKHJlc3VsdC5zdGRlcnIgfHwgcmVzdWx0LnN0ZG91dC5pbmNsdWRlcygnZXJyb3InKSB8fCByZXN1bHQuc3Rkb3V0LmluY2x1ZGVzKCdFUlJPUicpKSB7XG4gICAgICAgIHN0YXRlLml0ZXJhdGlvbl9jb3VudCA9IChzdGF0ZS5pdGVyYXRpb25fY291bnQgfHwgMCkgKyAxO1xuICAgICAgICBjb25zdCBlcnJvckNvbnRleHQgPSByZXN1bHQuc3RkZXJyIHx8IHJlc3VsdC5zdGRvdXQ7XG4gICAgICAgIHN0YXRlLmN1cnJlbnRfZXJyb3JfY29udGV4dCA9IGVycm9yQ29udGV4dDsgLy8gXHUwNDE3XHUwNDMxXHUwNDM1XHUwNDQwXHUwNDU2XHUwNDMzXHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzQVx1MDQzRVx1MDQzRFx1MDQ0Mlx1MDQzNVx1MDQzQVx1MDQ0MVx1MDQ0MiBcdTA0M0ZcdTA0M0VcdTA0M0NcdTA0MzhcdTA0M0JcdTA0M0FcdTA0MzhcbiAgICAgICAgdGhpcy5zdGF0ZU1hbmFnZXIudXBkYXRlU3RhdGUoc3RhdGUpO1xuXG4gICAgICAgIC8vIFx1MDQyNFx1MDQzRVx1MDQ0MFx1MDQzQ1x1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0NDBcdTA0NDNcdTA0M0FcdTA0NDJcdTA0NDNcdTA0NDBcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDMyXHUwNDM4XHUwNDQ1XHUwNDU2XHUwNDM0IFx1MDQzNFx1MDQzQlx1MDQ0RiBjZWhfY29kZXJcbiAgICAgICAgY29uc3QgZXJyb3JUeXBlID0gdGhpcy5jbGFzc2lmeUVycm9yKGVycm9yQ29udGV4dCk7XG4gICAgICAgIGNvbnN0IHN1Z2dlc3RlZEh5cG90aGVzZXMgPSB0aGlzLnN1Z2dlc3RGaXhlcyhlcnJvckNvbnRleHQsIGVycm9yVHlwZSk7XG5cbiAgICAgICAgLy8gQW50aS1Mb29wIFByb3RvY29sIFx1MjAxNCBcdTA0M0JcdTA0M0VcdTA0MzNcdTA0NTZcdTA0M0FcdTA0MzAgXHUwNDM3XHUwNDQzXHUwNDNGXHUwNDM4XHUwNDNEXHUwNDNBXHUwNDM4XG4gICAgICAgIGlmIChzdGF0ZS5pdGVyYXRpb25fY291bnQgPj0gNSkge1xuICAgICAgICAgIHJldHVybiAnRkFUQUwgRVJST1IuIFx1MDQxMlx1MDQ1Nlx1MDQzNFx1MDQzQVx1MDQzMFx1MDQ0MiBcdTA0MzRcdTA0M0UgXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEXHUwNDNEXHUwNDRDXHUwNDNFXHUwNDMzXHUwNDNFIFx1MDQzQVx1MDQzRVx1MDQzQ1x1MDQ1Nlx1MDQ0Mlx1MDQ0MyBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgNSBcdTA0M0RcdTA0MzVcdTA0MzJcdTA0MzRcdTA0MzBcdTA0M0JcdTA0MzhcdTA0NDUgXHUwNDQxXHUwNDNGXHUwNDQwXHUwNDNFXHUwNDMxLiBcdTA0MTJcdTA0MzhcdTA0M0FcdTA0M0JcdTA0MzhcdTA0NDcgY2VoX2Fza19odW1hbi4nO1xuICAgICAgICB9IGVsc2UgaWYgKHN0YXRlLml0ZXJhdGlvbl9jb3VudCA9PT0gMykge1xuICAgICAgICAgIHJldHVybiBKU09OLnN0cmluZ2lmeSh7XG4gICAgICAgICAgICBlcnJvcl90eXBlOiBlcnJvclR5cGUsXG4gICAgICAgICAgICBlcnJvcl9jb250ZXh0OiBlcnJvckNvbnRleHQsXG4gICAgICAgICAgICBzdWdnZXN0ZWRfaHlwb3RoZXNlczogc3VnZ2VzdGVkSHlwb3RoZXNlc1xuICAgICAgICAgIH0sIG51bGwsIDIpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFx1MDQxRlx1MDQzRVx1MDQzMlx1MDQzNVx1MDQ0MFx1MDQ0Mlx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDFcdTA0NDJcdTA0NDBcdTA0NDNcdTA0M0FcdTA0NDJcdTA0NDNcdTA0NDBcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDNFXHUwNDMxXHUyMDE5XHUwNDU0XHUwNDNBXHUwNDQyIFx1MjAxNCBcdTA0NDZcdTA0MzUgXHUwNDNBXHUwNDNCXHUwNDRFXHUwNDQ3XHUwNDNFXHUwNDMyXHUwNDNFIVxuICAgICAgICAgIHJldHVybiBKU09OLnN0cmluZ2lmeSh7XG4gICAgICAgICAgICBlcnJvcl90eXBlOiBlcnJvclR5cGUsXG4gICAgICAgICAgICBlcnJvcl9jb250ZXh0OiBlcnJvckNvbnRleHQsXG4gICAgICAgICAgICBzdWdnZXN0ZWRfaHlwb3RoZXNlczogc3VnZ2VzdGVkSHlwb3RoZXNlc1xuICAgICAgICAgIH0sIG51bGwsIDIpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBcdTA0MjNcdTA0NDFcdTA0M0ZcdTA0NTZcdTA0NDUgXHUyMDE0IFx1MDQzRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQ0MFx1MDQ0Rlx1MDQ1NFx1MDQzQ1x1MDQzRSBEb0RcbiAgICAgICAgY29uc3QgZG9kID0gc3RhdGUuZGVmaW5pdGlvbl9vZl9kb25lIHx8IFtdO1xuICAgICAgICBpZiAoZG9kLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAgIHJldHVybiBgXHUyNzA1IFx1MDQxQVx1MDQzRVx1MDQzQ1x1MDQzMFx1MDQzRFx1MDQzNFx1MDQzMCBcXFwiJHtjb21tYW5kX3RvX3J1bn1cXFwiIFx1MDQzRlx1MDQ0MFx1MDQzRVx1MDQzOVx1MDQ0OFx1MDQzQlx1MDQzMC4gXHUwNDIxXHUwNDQyXHUwNDMwXHUwNDNEOiAke3N0YXRlLnN0YXR1c30uXFxuXHUwNDFGXHUwNDQwXHUwNDM4XHUwNDNDXHUwNDU2XHUwNDQyXHUwNDNBXHUwNDMwOiBEZWZpbml0aW9uIG9mIERvbmUgXHUwNDNEXHUwNDM1IFx1MDQzMlx1MDQzOFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQ0N1x1MDQzNVx1MDQzRFx1MDQzRSBcdTIwMTQgXHUwNDNDXHUwNDNFXHUwNDM2XHUwNDNCXHUwNDM4XHUwNDMyXHUwNDNFLCBcdTA0MzdcdTA0MzBcdTA0MzRcdTA0MzBcdTA0NDdcdTA0MzAgXHUwNDM3XHUwNDMwXHUwNDMyXHUwNDM1XHUwNDQwXHUwNDQ4XHUwNDM1XHUwNDNEXHUwNDMwP2A7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzAgXHUwNDNGXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDMyXHUwNDU2XHUwNDQwXHUwNDNBXHUwNDMwIERvRCBcdTIwMTQgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQ0MFx1MDQzNVx1MDQzMFx1MDQzQlx1MDQ0Q1x1MDQzRFx1MDQzRVx1MDQzM1x1MDQzRSBcdTA0MzdcdTA0MzBcdTA0NDFcdTA0NDJcdTA0M0VcdTA0NDFcdTA0NDNcdTA0M0RcdTA0M0FcdTA0NDMgXHUwNDQyXHUwNDQzXHUwNDQyIFx1MDQzQ1x1MDQzMFx1MDQ1NCBcdTA0MzFcdTA0NDNcdTA0NDJcdTA0MzggTkxQIFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0NDhcdTA0MzBcdTA0MzFcdTA0M0JcdTA0M0VcdTA0M0RcdTA0M0RcdTA0MzhcdTA0MzkgXHUwNDMwXHUwNDNEXHUwNDMwXHUwNDNCXHUwNDU2XHUwNDM3XG4gICAgICAgIHJldHVybiBgXHUyNzA1IFx1MDQyM1x1MDQyMVx1MDQxRlx1MDQwNlx1MDQyNTogXFxcIiR7Y29tbWFuZF90b19ydW59XFxcIiBcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0MzlcdTA0NDhcdTA0M0VcdTA0MzIuXFxuXHUwNDEyXHUwNDQxXHUwNDM1IFx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzRlx1MDQzRVx1MDQzMlx1MDQ1Nlx1MDQzNFx1MDQzMFx1MDQ1NCBEZWZpbml0aW9uIG9mIERvbmUuIFx1MDQxN1x1MDQzMFx1MDQzNFx1MDQzMFx1MDQ0N1x1MDQ0MyBcdTA0M0NcdTA0M0VcdTA0MzZcdTA0M0RcdTA0MzAgXHUwNDM3XHUwNDMwXHUwNDMyXHUwNDM1XHUwNDQwXHUwNDQ4XHUwNDM4XHUwNDQyXHUwNDNFLmA7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzAgXHUwNDNBXHUwNDNCXHUwNDMwXHUwNDQxXHUwNDM4XHUwNDQ0XHUwNDU2XHUwNDNBXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGIFx1MDQzRlx1MDQzRVx1MDQzQ1x1MDQzOFx1MDQzQlx1MDQzRVx1MDQzQSBcdTIwMTQgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQzRlx1MDQzRVx1MDQ0N1x1MDQzMFx1MDQ0Mlx1MDQzQVx1MDQ0M1xuICBwcml2YXRlIGNsYXNzaWZ5RXJyb3IoZXJyb3I6IHN0cmluZyk6IHN0cmluZyB7XG4gICAgaWYgKGVycm9yLmluY2x1ZGVzKCdUeXBlJykgJiYgZXJyb3IuaW5jbHVkZXMoJ2lzIG5vdCBhc3NpZ25hYmxlIHRvJykpIHJldHVybiAnVHlwZVNjcmlwdCBUeXBlIEVycm9yJztcbiAgICBpZiAoZXJyb3IuaW5jbHVkZXMoJ0Nhbm5vdCBmaW5kIG1vZHVsZScpIHx8IGVycm9yLmluY2x1ZGVzKCdDYW5ub3QgZmluZCBuYW1lc3BhY2UnKSkgcmV0dXJuICdNb2R1bGUgSW1wb3J0IEVycm9yJztcbiAgICBpZiAoZXJyb3IuaW5jbHVkZXMoJ1VuZXhwZWN0ZWQgdG9rZW4nKSkgcmV0dXJuICdTeW50YXggRXJyb3InO1xuICAgIGlmIChlcnJvci5pbmNsdWRlcygnUHJvcGVydHknKSkgcmV0dXJuICdQcm9wZXJ0eSBBY2Nlc3MgRXJyb3InO1xuICAgIHJldHVybiAnVW5rbm93biBFcnJvcic7XG4gIH1cblxuICAvLyBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0NDFcdTA0NDJcdTA0NTYgXHUwNDNGXHUwNDU2XHUwNDM0XHUwNDNBXHUwNDMwXHUwNDM3XHUwNDNBXHUwNDM4IFx1MjAxNCBcdTA0NDBcdTA0M0VcdTA0MzdcdTA0NDhcdTA0MzhcdTA0NDBcdTA0NEVcdTA0MzkgXHUwNDM3XHUwNDMwIFx1MDQzRlx1MDQzRVx1MDQ0Mlx1MDQ0MFx1MDQzNVx1MDQzMVx1MDQzOFxuICBwcml2YXRlIHN1Z2dlc3RGaXhlcyhlcnJvcjogc3RyaW5nLCBlcnJvclR5cGU6IHN0cmluZyk6IHN0cmluZ1tdIHtcbiAgICBpZiAoZXJyb3JUeXBlID09PSAnVHlwZVNjcmlwdCBUeXBlIEVycm9yJykge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgXCJNaXNzaW5nIGltcG9ydCBvZiBpbnRlcmZhY2Ugb3IgdHlwZSBmcm9tICcuL3R5cGVzJyBvciBzaW1pbGFyXCIsXG4gICAgICAgIFwiQVBJIHJldHVybnMgc3RyaW5nIGJ1dCBjb2RlIGV4cGVjdHMgbnVtYmVyIChvciB2aWNlIHZlcnNhKVwiLFxuICAgICAgICBcIldyb25nIGRlZmF1bHQgdmFsdWUgaW4gZGVzdHJ1Y3R1cmluZyBhc3NpZ25tZW50IChlLmcuLCB1c2VySWQgPSAnMCcgaW5zdGVhZCBvZiAwKVwiXG4gICAgICBdO1xuICAgIH1cblxuICAgIGlmIChlcnJvclR5cGUgPT09ICdNb2R1bGUgSW1wb3J0IEVycm9yJykge1xuICAgICAgcmV0dXJuIFtcbiAgICAgICAgXCJNaXNzaW5nIGltcG9ydCBzdGF0ZW1lbnQgZm9yIG1vZHVsZVwiLFxuICAgICAgICBcIlR5cG8gaW4gZmlsZSBwYXRoIG9yIGV4dGVuc2lvbiAoLnRzIHZzIC5qcylcIixcbiAgICAgICAgXCJGaWxlIGlzIG5vdCBleHBvcnRlZCBmcm9tIGluZGV4LnRzIG9yIGJhcnJlbCBmaWxlXCJcbiAgICAgIF07XG4gICAgfVxuXG4gICAgaWYgKGVycm9yVHlwZSA9PT0gJ1N5bnRheCBFcnJvcicpIHtcbiAgICAgIHJldHVybiBbXG4gICAgICAgIFwiTWlzc2luZyBjb21tYSwgc2VtaWNvbG9uLCBvciBjbG9zaW5nIGJyYWNrZXRcIixcbiAgICAgICAgXCJXcm9uZyB1c2Ugb2YgYXJyb3cgZnVuY3Rpb24gb3IgdGVtcGxhdGUgbGl0ZXJhbFwiLFxuICAgICAgICBcIlVuZXNjYXBlZCBxdW90ZSBpbiBzdHJpbmdcIlxuICAgICAgXTtcbiAgICB9XG5cbiAgICByZXR1cm4gW1wiUmV2aWV3IHRoZSBlcnJvciBjb250ZXh0IGFuZCBjaGVjayBmaWxlIHN0cnVjdHVyZS5cIl07XG4gIH1cbn1cblxuLy8gXHUwNDFEXHUwNDM1IFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQ0M1x1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgcmVnaXN0ZXJUb29sIFx1MjAxNCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0M0VcdTA0MzJcdTA0NDNcdTA0NTRcdTA0NDJcdTA0NENcdTA0NDFcdTA0NEYgXHUwNDMwXHUwNDMyXHUwNDQyXHUwNDNFXHUwNDNDXHUwNDMwXHUwNDQyXHUwNDM4XHUwNDQ3XHUwNDNEXHUwNDMwIFx1MDQ0MFx1MDQzNVx1MDQ1NFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RiBcdTA0NDdcdTA0MzVcdTA0NDBcdTA0MzVcdTA0MzcgXHUwNDU2XHUwNDNDXHUwNDNGXHUwNDNFXHUwNDQwXHUwNDQyIFx1MDQ0MyBpbmRleC50cyIsICJpbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuLi9jb3JlL1N0YXRlTWFuYWdlcic7XG5cbmV4cG9ydCBjbGFzcyBDZWhBc2tIdW1hbiB7XG4gIG5hbWUgPSAnY2VoX2Fza19odW1hbic7XG4gIGRlc2NyaXB0aW9uID0gJ1x1MDQxN1x1MDQ0M1x1MDQzRlx1MDQzOFx1MDQzRFx1MDQ0Rlx1MDQ1NCBcdTA0MzJcdTA0MzhcdTA0M0FcdTA0M0VcdTA0M0RcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYgXHUwNDU2IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0Mlx1MDQ0M1x1MDQ1NCBcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0MzAgXHUwNDNGXHUwNDQwXHUwNDNFIFx1MDQ0M1x1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzRFx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ0Ri4gXHUwNDEyXHUwNDM4XHUwNDNBXHUwNDNFXHUwNDQwXHUwNDM4XHUwNDQxXHUwNDQyXHUwNDNFXHUwNDMyXHUwNDQzXHUwNDM5IFx1MDQzRlx1MDQ0MFx1MDQzOCBcdTA0MzdcdTA0MzBcdTA0NDZcdTA0MzhcdTA0M0FcdTA0M0JcdTA0MzVcdTA0M0RcdTA0M0RcdTA0NTYgXHUwNDMwXHUwNDMxXHUwNDNFIFx1MDQzQVx1MDQzRVx1MDQzQlx1MDQzOCBcdTA0M0ZcdTA0M0VcdTA0NDJcdTA0NDBcdTA0NTZcdTA0MzFcdTA0M0RcdTA0M0UgXHUwNDNFXHUwNDQyXHUwNDQwXHUwNDM4XHUwNDNDXHUwNDMwXHUwNDQyXHUwNDM4IFx1MDQ0MVx1MDQ0NVx1MDQzMlx1MDQzMFx1MDQzQlx1MDQzNVx1MDQzRFx1MDQzRFx1MDQ0Ri4nO1xuXG4gIGNvbnN0cnVjdG9yKHByaXZhdGUgc3RhdGVNYW5hZ2VyOiBTdGF0ZU1hbmFnZXIpIHt9XG5cbiAgYXN5bmMgY2FsbCh7XG4gICAgcXVlc3Rpb25fdG9fdXNlcixcbiAgICByZWFzb25cbiAgfToge1xuICAgIHF1ZXN0aW9uX3RvX3VzZXI6IHN0cmluZztcbiAgICByZWFzb246ICduZWVkc19hcHByb3ZhbCcgfCAnZmF0YWxfZXJyb3InIHwgJ2NsYXJpZmljYXRpb24nO1xuICB9KTogUHJvbWlzZTxzdHJpbmc+IHtcbiAgICAvLyBcdTA0MUVcdTA0M0RcdTA0M0VcdTA0MzJcdTA0M0JcdTA0NEVcdTA0NTRcdTA0M0NcdTA0M0UgXHUwNDQxXHUwNDQyXHUwNDMwXHUwNDNEIFx1MDQzRFx1MDQzMCBcdTA0M0VcdTA0NDdcdTA0NTZcdTA0M0FcdTA0NDNcdTA0MzJcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEZcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMuc3RhdGVNYW5hZ2VyLmdldFN0YXRlKCk7XG4gICAgc3RhdGUuc3RhdHVzID0gJ1dBSVRJTkdfRk9SX1VTRVInO1xuICAgIHN0YXRlLmxhc3RfcXVlc3Rpb25fdG9fdXNlciA9IHF1ZXN0aW9uX3RvX3VzZXI7XG4gICAgc3RhdGUud2FpdGluZ19yZWFzb24gPSByZWFzb247XG4gICAgdGhpcy5zdGF0ZU1hbmFnZXIudXBkYXRlU3RhdGUoc3RhdGUpO1xuXG4gICAgLy8gXHUwNDFGXHUwNDNFXHUwNDMyXHUwNDM1XHUwNDQwXHUwNDQyXHUwNDMwXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQzRlx1MDQzRVx1MDQ0MFx1MDQzRVx1MDQzNlx1MDQzRFx1MDQ1Nlx1MDQzOSBcdTA0NDBcdTA0NEZcdTA0MzRcdTA0M0VcdTA0M0EgXHUyMDE0IFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzM1x1MDQ1Nlx1MDQzRCBcdTA0M0RcdTA0MzUgXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDNGXHUwNDNFXHUwNDMyXHUwNDU2XHUwNDM0XHUwNDMwXHUwNDU0IFx1MDQzMFx1MDQzMlx1MDQ0Mlx1MDQzRVx1MDQzQ1x1MDQzMFx1MDQ0Mlx1MDQzOFx1MDQ0N1x1MDQzRFx1MDQzRSwgXHUwNDMwIFx1MDQ0N1x1MDQzNVx1MDQzQVx1MDQzMFx1MDQ1NCBcdTA0M0RcdTA0MzAgXHUwNDMyXHUwNDMyXHUwNDU2XHUwNDM0IFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQ0M1x1MDQzMlx1MDQzMFx1MDQ0N1x1MDQzMFxuICAgIHJldHVybiAnJztcbiAgfVxufVxuXG4vLyBcdTA0MURcdTA0MzUgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDQzXHUwNDU0XHUwNDNDXHUwNDNFIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyByZWdpc3RlclRvb2wgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQ0MFx1MDQzOFx1MDQ0MVx1MDQ0Mlx1MDQzRVx1MDQzMlx1MDQ0M1x1MDQ1NFx1MDQ0Mlx1MDQ0Q1x1MDQ0MVx1MDQ0RiBcdTA0MzBcdTA0MzJcdTA0NDJcdTA0M0VcdTA0M0NcdTA0MzBcdTA0NDJcdTA0MzhcdTA0NDdcdTA0M0RcdTA0MzAgXHUwNDQwXHUwNDM1XHUwNDU0XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDMwXHUwNDQ2XHUwNDU2XHUwNDRGIFx1MDQ0N1x1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzNyBcdTA0NTZcdTA0M0NcdTA0M0ZcdTA0M0VcdTA0NDBcdTA0NDIgXHUwNDQzIGluZGV4LnRzIiwgImltcG9ydCB7IFBsdWdpbkNvbnRleHQsIHRvb2wsIFRvb2xzUHJvdmlkZXJDb250cm9sbGVyIH0gZnJvbSAnQGxtc3R1ZGlvL3Nkayc7XG5pbXBvcnQgeyB6IH0gZnJvbSAnem9kJztcblxuaW1wb3J0IHsgQ29uZmlnUmVhZGVyIH0gZnJvbSAnLi9jb3JlL0NvbmZpZ1JlYWRlcic7XG5pbXBvcnQgeyBTdGF0ZU1hbmFnZXIgfSBmcm9tICcuL2NvcmUvU3RhdGVNYW5hZ2VyJztcbmltcG9ydCB7IEZpbGVPcHMgfSBmcm9tICcuL2NvcmUvRmlsZU9wcyc7XG5pbXBvcnQgeyBHaXRNYW5hZ2VyIH0gZnJvbSAnLi9jb3JlL0dpdE1hbmFnZXInO1xuaW1wb3J0IHsgQ29tbWFuZFJ1bm5lciB9IGZyb20gJy4vY29yZS9Db21tYW5kUnVubmVyJztcblxuaW1wb3J0IHsgQ2VoT3JjaGVzdHJhdG9yIH0gZnJvbSAnLi9hZ2VudHMvY2VoX29yY2hlc3RyYXRvcic7XG5pbXBvcnQgeyBDZWhBcmNoaXRlY3QgfSBmcm9tICcuL2FnZW50cy9jZWhfYXJjaGl0ZWN0JztcbmltcG9ydCB7IENlaFJlc2VhcmNoZXIgfSBmcm9tICcuL2FnZW50cy9jZWhfcmVzZWFyY2hlcic7XG5pbXBvcnQgeyBDZWhDb2RlciB9IGZyb20gJy4vYWdlbnRzL2NlaF9jb2Rlcic7XG5pbXBvcnQgeyBDZWhRQSB9IGZyb20gJy4vYWdlbnRzL2NlaF9xYSc7XG5pbXBvcnQgeyBDZWhBc2tIdW1hbiB9IGZyb20gJy4vYWdlbnRzL2NlaF9hc2tfaHVtYW4nO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gdG9vbHNQcm92aWRlcihjdGw6IFRvb2xzUHJvdmlkZXJDb250cm9sbGVyKSB7XG4gIGNvbnN0IHdvcmtzcGFjZVJvb3QgPSAnLi93b3Jrc3BhY2UnO1xuXG4gIGNvbnN0IGNvbmZpZ1JlYWRlciA9IG5ldyBDb25maWdSZWFkZXIod29ya3NwYWNlUm9vdCk7XG4gIGNvbnN0IHN0YXRlTWFuYWdlciA9IG5ldyBTdGF0ZU1hbmFnZXIod29ya3NwYWNlUm9vdCk7XG4gIGNvbnN0IGZpbGVPcHMgPSBuZXcgRmlsZU9wcyh3b3Jrc3BhY2VSb290KTtcbiAgY29uc3QgZ2l0TWFuYWdlciA9IG5ldyBHaXRNYW5hZ2VyKHdvcmtzcGFjZVJvb3QpO1xuICBjb25zdCBjb21tYW5kUnVubmVyID0gbmV3IENvbW1hbmRSdW5uZXIoY29uZmlnUmVhZGVyLmdldEFsbG93ZWRDb21tYW5kcygpKTtcblxuICBjb25zdCBvcmNoZXN0cmF0b3IgPSBuZXcgQ2VoT3JjaGVzdHJhdG9yKHN0YXRlTWFuYWdlciwgY29uZmlnUmVhZGVyKTtcbiAgY29uc3QgYXJjaGl0ZWN0ID0gbmV3IENlaEFyY2hpdGVjdChzdGF0ZU1hbmFnZXIpO1xuICBjb25zdCByZXNlYXJjaGVyID0gbmV3IENlaFJlc2VhcmNoZXIoZmlsZU9wcyk7XG4gIGNvbnN0IGNvZGVyID0gbmV3IENlaENvZGVyKHN0YXRlTWFuYWdlciwgZmlsZU9wcywgY29tbWFuZFJ1bm5lcik7XG4gIGNvbnN0IHFhID0gbmV3IENlaFFBKHN0YXRlTWFuYWdlciwgY29tbWFuZFJ1bm5lcik7XG4gIGNvbnN0IGFza0h1bWFuID0gbmV3IENlaEFza0h1bWFuKHN0YXRlTWFuYWdlcik7XG5cbiAgY29uc3QgYWdlbnRQcm9tcHRzID0gY29uZmlnUmVhZGVyLmdldEFnZW50UHJvbXB0cygpO1xuXG4gIGZ1bmN0aW9uIGFwcGx5U3lzdGVtUHJvbXB0KHJlc3VsdDogc3RyaW5nIHwgdm9pZCwgcm9sZUtleTogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBpZiAoIXJlc3VsdCkgcmV0dXJuIFwiXCI7XG4gICAgY29uc3Qgc3lzdGVtUHJvbXB0ID0gYWdlbnRQcm9tcHRzW3JvbGVLZXldO1xuICAgIGlmICghc3lzdGVtUHJvbXB0KSB7XG4gICAgICBjb25zb2xlLndhcm4oYFx1MjZBMFx1RkUwRiBcdTA0MUZcdTA0NDBcdTA0M0VcdTA0M0NcdTA0M0ZcdTA0NDIgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQzMFx1MDQzM1x1MDQzNVx1MDQzRFx1MDQ0Mlx1MDQzMCAnJHtyb2xlS2V5fScgXHUwNDNEXHUwNDM1IFx1MDQzN1x1MDQzRFx1MDQzMFx1MDQzOVx1MDQzNFx1MDQzNVx1MDQzRFx1MDQzRSBcdTA0MzIgXHUwNDNBXHUwNDNFXHUwNDNEXHUwNDQ0XHUwNDU2XHUwNDMzXHUwNDQzLmApO1xuICAgICAgcmV0dXJuIFN0cmluZyhyZXN1bHQpO1xuICAgIH1cbiAgICByZXR1cm4gYFtTWVNURU06ICR7c3lzdGVtUHJvbXB0fV1cXG5cXG4ke3Jlc3VsdH1gO1xuICB9XG5cbiAgLy8gXHUwNDIwXHUwNDE1XHUwNDA0XHUwNDIxXHUwNDIyXHUwNDIwXHUwNDEwXHUwNDI2XHUwNDA2XHUwNDJGIFx1MDQwNlx1MDQxRFx1MDQyMVx1MDQyMlx1MDQyMFx1MDQyM1x1MDQxQ1x1MDQxNVx1MDQxRFx1MDQyMlx1MDQwNlx1MDQxMiAoXHUwNDExXHUwNDE1XHUwNDE3IHoub2JqZWN0LCBcdTA0MjJcdTA0MDZcdTA0MUJcdTA0MkNcdTA0MUFcdTA0MTggXHUwNDFGXHUwNDIwXHUwNDJGXHUwNDFDXHUwNDA2IFx1MDQxRlx1MDQxRVx1MDQxQlx1MDQyRilcbiAgcmV0dXJuIFtcbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfb3JjaGVzdHJhdG9yJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnXHUwNDFFXHUwNDQwXHUwNDNBXHUwNDM1XHUwNDQxXHUwNDQyXHUwNDQwXHUwNDMwXHUwNDQyXHUwNDNFXHUwNDQwIEMuRS5ILiBcdTIwMTQgXHUwNDNGXHUwNDQwXHUwNDM4XHUwNDM5XHUwNDNDXHUwNDMwXHUwNDU0IFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0MiBcdTA0M0FcdTA0M0VcdTA0NDBcdTA0MzhcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0NDdcdTA0MzAgXHUwNDU2IFx1MDQ0MFx1MDQzRVx1MDQzN1x1MDQzRlx1MDQzRVx1MDQzNFx1MDQ1Nlx1MDQzQlx1MDQ0Rlx1MDQ1NCBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzRcdTA0MzBcdTA0M0RcdTA0M0RcdTA0NEYuJyxcbiAgICAgIHBhcmFtZXRlcnM6IHtcbiAgICAgICAgdXNlcl9yZXF1ZXN0OiB6LnN0cmluZygpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBvcmNoZXN0cmF0b3IuY2FsbChwYXJhbXMpO1xuICAgICAgICByZXR1cm4gYXBwbHlTeXN0ZW1Qcm9tcHQocmVzLCAnb3JjaGVzdHJhdG9yJyk7XG4gICAgICB9LFxuICAgIH0pLFxuICAgIHRvb2woe1xuICAgICAgbmFtZTogJ2NlaF9hcmNoaXRlY3QnLFxuICAgICAgZGVzY3JpcHRpb246ICdcdTA0MTBcdTA0NDBcdTA0NDVcdTA0NTZcdTA0NDJcdTA0MzVcdTA0M0FcdTA0NDJcdTA0M0VcdTA0NDAgXHUyMDE0IFx1MDQ0NFx1MDQzRVx1MDQ0MFx1MDQzQ1x1MDQ0M1x1MDQ1NCBcdTA0NDFcdTA0NDJcdTA0NDBcdTA0NDNcdTA0M0FcdTA0NDJcdTA0NDNcdTA0NDBcdTA0NDMgXHUwNDNGXHUwNDQwXHUwNDNFXHUwNDM1XHUwNDNBXHUwNDQyXHUwNDQzLCBcdTA0MzNcdTA0MzVcdTA0M0RcdTA0MzVcdTA0NDBcdTA0NDNcdTA0NTQgXHUwNDNGXHUwNDNCXHUwNDMwXHUwNDNEXHUwNDM4LicsXG4gICAgICBwYXJhbWV0ZXJzOiB7XG4gICAgICAgIHByb3Bvc2VkX2ZpbGVfcGxhbjogei5hcnJheSh6LnN0cmluZygpKSxcbiAgICAgICAgIGRlZmluaXRpb25fb2ZfZG9uZTogei5hcnJheSh6LnN0cmluZygpKVxuICAgICAgfSxcbiAgICAgIGltcGxlbWVudGF0aW9uOiBhc3luYyAocGFyYW1zOiBhbnkpID0+IHtcbiAgICAgICAgY29uc3QgcmVzID0gYXdhaXQgYXJjaGl0ZWN0LmNhbGwocGFyYW1zKTtcbiAgICAgICAgcmV0dXJuIGFwcGx5U3lzdGVtUHJvbXB0KHJlcywgJ2FyY2hpdGVjdCcpO1xuICAgICAgfSxcbiAgICB9KSxcbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfcmVzZWFyY2hlcicsXG4gICAgICBkZXNjcmlwdGlvbjogJ1x1MDQxNFx1MDQzRVx1MDQ0MVx1MDQzQlx1MDQ1Nlx1MDQzNFx1MDQzRFx1MDQzOFx1MDQzQSBcdTIwMTQgXHUwNDQ4XHUwNDQzXHUwNDNBXHUwNDMwXHUwNDU0IFx1MDQ1Nlx1MDQzRFx1MDQ0NFx1MDQzRVx1MDQ0MFx1MDQzQ1x1MDQzMFx1MDQ0Nlx1MDQ1Nlx1MDQ0RSBcdTA0MzIgXHUwNDNDXHUwNDM1XHUwNDQwXHUwNDM1XHUwNDM2XHUwNDU2IFx1MDQzMFx1MDQzMVx1MDQzRSBcdTA0M0JcdTA0M0VcdTA0M0FcdTA0MzBcdTA0M0JcdTA0NENcdTA0M0RcdTA0MzhcdTA0NDUgXHUwNDQ0XHUwNDMwXHUwNDM5XHUwNDNCXHUwNDMwXHUwNDQ1LicsXG4gICAgICBwYXJhbWV0ZXJzOiB7XG4gICAgICAgIGZpbGVfcGF0aDogei5zdHJpbmcoKSxcbiAgICAgICAgIG1vZGU6IHouZW51bShbXCJmdWxsXCIsIFwib3V0bGluZVwiXSksXG4gICAgICAgICBxdWVyeTogei5zdHJpbmcoKS5vcHRpb25hbCgpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCByZXNlYXJjaGVyLmNhbGwocGFyYW1zKTtcbiAgICAgICAgcmV0dXJuIGFwcGx5U3lzdGVtUHJvbXB0KHJlcywgJ3Jlc2VhcmNoZXInKTtcbiAgICAgIH0sXG4gICAgfSksXG4gICAgdG9vbCh7XG4gICAgICBuYW1lOiAnY2VoX2NvZGVyJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnXHUwNDFGXHUwNDQwXHUwNDNFXHUwNDMzXHUwNDQwXHUwNDMwXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDQyIFx1MjAxNCBcdTA0MzNcdTA0MzVcdTA0M0RcdTA0MzVcdTA0NDBcdTA0NDNcdTA0NTQgXHUwNDQyXHUwNDMwIFx1MDQ0MFx1MDQzNVx1MDQzNFx1MDQzMFx1MDQzM1x1MDQ0M1x1MDQ1NCBcdTA0M0FcdTA0M0VcdTA0MzQgXHUwNDM3XHUwNDMwIFx1MDQzN1x1MDQzMFx1MDQzRlx1MDQzOFx1MDQ0Mlx1MDQzRVx1MDQzQy4gXHUwNDFGXHUwNDQwXHUwNDMwXHUwNDQ2XHUwNDRFXHUwNDM5IFx1MDQzNyBuZXdfaHlwb3RoZXNlcyBcdTA0MzdcdTA0MzBcdTA0M0NcdTA0NTZcdTA0NDFcdTA0NDJcdTA0NEMgZml4X2h5cG90aGVzaXMvbmV3X2NvZGUgXHUwNDM0XHUwNDNCXHUwNDRGIFx1MDQ0Mlx1MDQzRVx1MDQ0N1x1MDQzRFx1MDQ1Nlx1MDQ0OFx1MDQzRVx1MDQ1NyBcdTA0MzRcdTA0NTZcdTA0MzBcdTA0MzNcdTA0M0RcdTA0M0VcdTA0NDFcdTA0NDJcdTA0MzhcdTA0M0FcdTA0MzguJyxcbiAgICAgIHBhcmFtZXRlcnM6IHtcbiAgICAgICAgZmlsZV9wYXRoOiB6LnN0cmluZygpLFxuICAgICAgICAgYWN0aW9uOiB6LmVudW0oW1wiY3JlYXRlX2ZpbGVcIiwgXCJyZXBsYWNlX2Jsb2NrXCIsIFwiYXBwZW5kXCJdKSxcbiAgICAgICAgIGZpeF9oeXBvdGhlc2lzOiB6LnN0cmluZygpLm9wdGlvbmFsKCksIC8vIFx1MDQxN1x1MDQzMFx1MDQzQlx1MDQzOFx1MDQ0OFx1MDQzMFx1MDQ1NFx1MDQzQ1x1MDQzRSBcdTA0MzRcdTA0M0JcdTA0NEYgXHUwNDQxXHUwNDQzXHUwNDNDXHUwNDU2XHUwNDQxXHUwNDNEXHUwNDNFXHUwNDQxXHUwNDQyXHUwNDU2XG4gICAgICAgICBzZWFyY2hfc3RyaW5nOiB6LnN0cmluZygpLm9wdGlvbmFsKCksXG4gICAgICAgICBuZXdfY29kZTogei5zdHJpbmcoKS5vcHRpb25hbCgpLFxuICAgICAgICAgbmV3X2h5cG90aGVzZXM6IHouYXJyYXkoXG4gICAgICAgICAgIHoub2JqZWN0KHtcbiAgICAgICAgICAgICByZWFzb246IHouc3RyaW5nKCksXG4gICAgICAgICAgICAgY29kZTogei5zdHJpbmcoKVxuICAgICAgICAgICB9KVxuICAgICAgICAgKS5vcHRpb25hbCgpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBjb2Rlci5jYWxsKHBhcmFtcyk7XG4gICAgICAgIHJldHVybiBhcHBseVN5c3RlbVByb21wdChyZXMsICdjb2RlcicpO1xuICAgICAgfSxcbiAgICB9KSxcbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfcWEnLFxuICAgICAgZGVzY3JpcHRpb246ICdcdTA0MjJcdTA0MzVcdTA0NDFcdTA0NDJcdTA0NDNcdTA0MzJcdTA0MzBcdTA0M0JcdTA0NENcdTA0M0RcdTA0MzhcdTA0M0EgXHUyMDE0IFx1MDQzMlx1MDQzOFx1MDQzQVx1MDQzRVx1MDQzRFx1MDQ0M1x1MDQ1NCBcdTA0NDJcdTA0MzVcdTA0NDFcdTA0NDJcdTA0MzgsIFx1MDQzRlx1MDQzNVx1MDQ0MFx1MDQzNVx1MDQzMlx1MDQ1Nlx1MDQ0MFx1MDQ0Rlx1MDQ1NCBcdTA0NDBcdTA0M0VcdTA0MzFcdTA0M0VcdTA0NDJcdTA0M0VcdTA0NDFcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0M0NcdTA0M0VcdTA0MzZcdTA0M0RcdTA0NTZcdTA0NDFcdTA0NDJcdTA0NEMgXHUwNDNBXHUwNDNFXHUwNDM0XHUwNDQzLicsXG4gICAgICBwYXJhbWV0ZXJzOiB7XG4gICAgICAgIGNvbW1hbmRfdG9fcnVuOiB6LnN0cmluZygpXG4gICAgICB9LFxuICAgICAgaW1wbGVtZW50YXRpb246IGFzeW5jIChwYXJhbXM6IGFueSkgPT4ge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBxYS5jYWxsKHBhcmFtcyk7XG4gICAgICAgIHJldHVybiBhcHBseVN5c3RlbVByb21wdChyZXMsICdxYScpO1xuICAgICAgfSxcbiAgICB9KSxcbiAgICB0b29sKHtcbiAgICAgIG5hbWU6ICdjZWhfYXNrX2h1bWFuJyxcbiAgICAgIGRlc2NyaXB0aW9uOiAnXHUwNDE3XHUwNDMwXHUwNDNGXHUwNDM4XHUwNDQyXHUwNDMwXHUwNDQyXHUwNDM4IFx1MDQzQlx1MDQ0RVx1MDQzNFx1MDQzOFx1MDQzRFx1MDQ0MyBcdTIwMTQgXHUwNDM3XHUwNDQzXHUwNDNGXHUwNDM4XHUwNDNEXHUwNDRGXHUwNDU0IFx1MDQzMFx1MDQzMlx1MDQ0Mlx1MDQzRVx1MDQzQ1x1MDQzMFx1MDQ0Mlx1MDQzOFx1MDQ0N1x1MDQzRFx1MDQzOFx1MDQzOSBcdTA0M0ZcdTA0NDBcdTA0M0VcdTA0NDZcdTA0MzVcdTA0NDEgXHUwNDU2IFx1MDQ0N1x1MDQzNVx1MDQzQVx1MDQzMFx1MDQ1NCBcdTA0M0RcdTA0MzAgXHUwNDMyXHUwNDMyXHUwNDU2XHUwNDM0LicsXG4gICAgICBwYXJhbWV0ZXJzOiB7XG4gICAgICAgIHF1ZXN0aW9uX3RvX3VzZXI6IHouc3RyaW5nKCksXG4gICAgICAgICByZWFzb246IHouZW51bShbXCJuZWVkc19hcHByb3ZhbFwiLCBcImZhdGFsX2Vycm9yXCIsIFwiY2xhcmlmaWNhdGlvblwiXSlcbiAgICAgIH0sXG4gICAgICBpbXBsZW1lbnRhdGlvbjogYXN5bmMgKHBhcmFtczogYW55KSA9PiB7XG4gICAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGFza0h1bWFuLmNhbGwocGFyYW1zKTtcbiAgICAgICAgcmV0dXJuIFN0cmluZyhyZXMpO1xuICAgICAgfSxcbiAgICB9KVxuICBdO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbWFpbihjb250ZXh0OiBQbHVnaW5Db250ZXh0KSB7XG4gIGNvbnRleHQud2l0aFRvb2xzUHJvdmlkZXIodG9vbHNQcm92aWRlcik7XG4gIGNvbnNvbGUubG9nKCdcdTI3MDUgQy5FLkguIFx1MDQzRlx1MDQzQlx1MDQzMFx1MDQzM1x1MDQ1Nlx1MDQzRCBcdTA0MzdcdTA0MzBcdTA0MzJcdTA0MzBcdTA0M0RcdTA0NDJcdTA0MzBcdTA0MzZcdTA0MzVcdTA0M0RcdTA0M0UgXHUwNDQyXHUwNDMwIFx1MDQ1Nlx1MDQzRFx1MDQ0MVx1MDQ0Mlx1MDQ0MFx1MDQ0M1x1MDQzQ1x1MDQzNVx1MDQzRFx1MDQ0Mlx1MDQzOCBcdTA0MzdcdTA0MzBcdTA0NDBcdTA0MzVcdTA0NTRcdTA0NDFcdTA0NDJcdTA0NDBcdTA0M0VcdTA0MzJcdTA0MzBcdTA0M0RcdTA0M0UhJyk7XG59XG4iLCAiaW1wb3J0IHsgTE1TdHVkaW9DbGllbnQsIHR5cGUgUGx1Z2luQ29udGV4dCB9IGZyb20gXCJAbG1zdHVkaW8vc2RrXCI7XG5cbmRlY2xhcmUgdmFyIHByb2Nlc3M6IGFueTtcblxuLy8gV2UgcmVjZWl2ZSBydW50aW1lIGluZm9ybWF0aW9uIGluIHRoZSBlbnZpcm9ubWVudCB2YXJpYWJsZXMuXG5jb25zdCBjbGllbnRJZGVudGlmaWVyID0gcHJvY2Vzcy5lbnYuTE1TX1BMVUdJTl9DTElFTlRfSURFTlRJRklFUjtcbmNvbnN0IGNsaWVudFBhc3NrZXkgPSBwcm9jZXNzLmVudi5MTVNfUExVR0lOX0NMSUVOVF9QQVNTS0VZO1xuY29uc3QgYmFzZVVybCA9IHByb2Nlc3MuZW52LkxNU19QTFVHSU5fQkFTRV9VUkw7XG5cbmNvbnN0IGNsaWVudCA9IG5ldyBMTVN0dWRpb0NsaWVudCh7XG4gIGNsaWVudElkZW50aWZpZXIsXG4gIGNsaWVudFBhc3NrZXksXG4gIGJhc2VVcmwsXG59KTtcblxuKGdsb2JhbFRoaXMgYXMgYW55KS5fX0xNU19QTFVHSU5fQ09OVEVYVCA9IHRydWU7XG5cbmxldCBwcmVkaWN0aW9uTG9vcEhhbmRsZXJTZXQgPSBmYWxzZTtcbmxldCBwcm9tcHRQcmVwcm9jZXNzb3JTZXQgPSBmYWxzZTtcbmxldCBjb25maWdTY2hlbWF0aWNzU2V0ID0gZmFsc2U7XG5sZXQgZ2xvYmFsQ29uZmlnU2NoZW1hdGljc1NldCA9IGZhbHNlO1xubGV0IHRvb2xzUHJvdmlkZXJTZXQgPSBmYWxzZTtcbmxldCBnZW5lcmF0b3JTZXQgPSBmYWxzZTtcblxuY29uc3Qgc2VsZlJlZ2lzdHJhdGlvbkhvc3QgPSBjbGllbnQucGx1Z2lucy5nZXRTZWxmUmVnaXN0cmF0aW9uSG9zdCgpO1xuXG5jb25zdCBwbHVnaW5Db250ZXh0OiBQbHVnaW5Db250ZXh0ID0ge1xuICB3aXRoUHJlZGljdGlvbkxvb3BIYW5kbGVyOiAoZ2VuZXJhdGUpID0+IHtcbiAgICBpZiAocHJlZGljdGlvbkxvb3BIYW5kbGVyU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJQcmVkaWN0aW9uTG9vcEhhbmRsZXIgYWxyZWFkeSByZWdpc3RlcmVkXCIpO1xuICAgIH1cbiAgICBpZiAodG9vbHNQcm92aWRlclNldCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiUHJlZGljdGlvbkxvb3BIYW5kbGVyIGNhbm5vdCBiZSB1c2VkIHdpdGggYSB0b29scyBwcm92aWRlclwiKTtcbiAgICB9XG5cbiAgICBwcmVkaWN0aW9uTG9vcEhhbmRsZXJTZXQgPSB0cnVlO1xuICAgIHNlbGZSZWdpc3RyYXRpb25Ib3N0LnNldFByZWRpY3Rpb25Mb29wSGFuZGxlcihnZW5lcmF0ZSk7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG4gIHdpdGhQcm9tcHRQcmVwcm9jZXNzb3I6IChwcmVwcm9jZXNzKSA9PiB7XG4gICAgaWYgKHByb21wdFByZXByb2Nlc3NvclNldCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiUHJvbXB0UHJlcHJvY2Vzc29yIGFscmVhZHkgcmVnaXN0ZXJlZFwiKTtcbiAgICB9XG4gICAgcHJvbXB0UHJlcHJvY2Vzc29yU2V0ID0gdHJ1ZTtcbiAgICBzZWxmUmVnaXN0cmF0aW9uSG9zdC5zZXRQcm9tcHRQcmVwcm9jZXNzb3IocHJlcHJvY2Vzcyk7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG4gIHdpdGhDb25maWdTY2hlbWF0aWNzOiAoY29uZmlnU2NoZW1hdGljcykgPT4ge1xuICAgIGlmIChjb25maWdTY2hlbWF0aWNzU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJDb25maWcgc2NoZW1hdGljcyBhbHJlYWR5IHJlZ2lzdGVyZWRcIik7XG4gICAgfVxuICAgIGNvbmZpZ1NjaGVtYXRpY3NTZXQgPSB0cnVlO1xuICAgIHNlbGZSZWdpc3RyYXRpb25Ib3N0LnNldENvbmZpZ1NjaGVtYXRpY3MoY29uZmlnU2NoZW1hdGljcyk7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG4gIHdpdGhHbG9iYWxDb25maWdTY2hlbWF0aWNzOiAoZ2xvYmFsQ29uZmlnU2NoZW1hdGljcykgPT4ge1xuICAgIGlmIChnbG9iYWxDb25maWdTY2hlbWF0aWNzU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJHbG9iYWwgY29uZmlnIHNjaGVtYXRpY3MgYWxyZWFkeSByZWdpc3RlcmVkXCIpO1xuICAgIH1cbiAgICBnbG9iYWxDb25maWdTY2hlbWF0aWNzU2V0ID0gdHJ1ZTtcbiAgICBzZWxmUmVnaXN0cmF0aW9uSG9zdC5zZXRHbG9iYWxDb25maWdTY2hlbWF0aWNzKGdsb2JhbENvbmZpZ1NjaGVtYXRpY3MpO1xuICAgIHJldHVybiBwbHVnaW5Db250ZXh0O1xuICB9LFxuICB3aXRoVG9vbHNQcm92aWRlcjogKHRvb2xzUHJvdmlkZXIpID0+IHtcbiAgICBpZiAodG9vbHNQcm92aWRlclNldCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKFwiVG9vbHMgcHJvdmlkZXIgYWxyZWFkeSByZWdpc3RlcmVkXCIpO1xuICAgIH1cbiAgICBpZiAocHJlZGljdGlvbkxvb3BIYW5kbGVyU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJUb29scyBwcm92aWRlciBjYW5ub3QgYmUgdXNlZCB3aXRoIGEgcHJlZGljdGlvbkxvb3BIYW5kbGVyXCIpO1xuICAgIH1cblxuICAgIHRvb2xzUHJvdmlkZXJTZXQgPSB0cnVlO1xuICAgIHNlbGZSZWdpc3RyYXRpb25Ib3N0LnNldFRvb2xzUHJvdmlkZXIodG9vbHNQcm92aWRlcik7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG4gIHdpdGhHZW5lcmF0b3I6IChnZW5lcmF0b3IpID0+IHtcbiAgICBpZiAoZ2VuZXJhdG9yU2V0KSB7XG4gICAgICB0aHJvdyBuZXcgRXJyb3IoXCJHZW5lcmF0b3IgYWxyZWFkeSByZWdpc3RlcmVkXCIpO1xuICAgIH1cblxuICAgIGdlbmVyYXRvclNldCA9IHRydWU7XG4gICAgc2VsZlJlZ2lzdHJhdGlvbkhvc3Quc2V0R2VuZXJhdG9yKGdlbmVyYXRvcik7XG4gICAgcmV0dXJuIHBsdWdpbkNvbnRleHQ7XG4gIH0sXG59O1xuXG5pbXBvcnQoXCIuLy4uL3NyYy9pbmRleC50c1wiKS50aGVuKGFzeW5jIG1vZHVsZSA9PiB7XG4gIHJldHVybiBhd2FpdCBtb2R1bGUubWFpbihwbHVnaW5Db250ZXh0KTtcbn0pLnRoZW4oKCkgPT4ge1xuICBzZWxmUmVnaXN0cmF0aW9uSG9zdC5pbml0Q29tcGxldGVkKCk7XG59KS5jYXRjaCgoZXJyb3IpID0+IHtcbiAgY29uc29sZS5lcnJvcihcIkZhaWxlZCB0byBleGVjdXRlIHRoZSBtYWluIGZ1bmN0aW9uIG9mIHRoZSBwbHVnaW4uXCIpO1xuICBjb25zb2xlLmVycm9yKGVycm9yKTtcbn0pO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQSxRQUNBLE1BQ0EsYUFFYTtBQUpiO0FBQUE7QUFBQTtBQUFBLFNBQW9CO0FBQ3BCLFdBQXNCO0FBQ3RCLGtCQUFpQjtBQUVWLElBQU0sZUFBTixNQUFtQjtBQUFBLE1BQ2hCO0FBQUEsTUFDUztBQUFBLE1BRWpCLFlBQVksZUFBdUI7QUFDakMsYUFBSyxhQUFrQixVQUFLLGVBQWUsa0JBQWtCO0FBQzdELGFBQUssV0FBVztBQUFBLE1BQ2xCO0FBQUEsTUFFUSxhQUFtQjtBQUN6QixZQUFJLENBQUksY0FBVyxLQUFLLFVBQVUsR0FBRztBQUNuQyxnQkFBTSxJQUFJLE1BQU0sb0tBQWtDLEtBQUssVUFBVSxFQUFFO0FBQUEsUUFDckU7QUFFQSxjQUFNLGdCQUFtQixnQkFBYSxLQUFLLFlBQVksTUFBTTtBQUM3RCxhQUFLLFNBQVMsWUFBQUEsUUFBSyxNQUFNLGFBQWE7QUFFdEMsWUFBSSxDQUFDLEtBQUssT0FBTyxrQkFBa0IsQ0FBQyxLQUFLLE9BQU8sb0JBQW9CLENBQUMsS0FBSyxPQUFPLGdCQUFnQjtBQUMvRixnQkFBTSxJQUFJLE1BQU0sbU9BQXlEO0FBQUEsUUFDM0U7QUFBQSxNQUNGO0FBQUEsTUFFTyxtQkFBMkI7QUFDaEMsZUFBTyxLQUFLLE9BQU87QUFBQSxNQUNyQjtBQUFBLE1BRU8scUJBQStCO0FBQ3BDLGVBQU8sS0FBSyxPQUFPO0FBQUEsTUFDckI7QUFBQSxNQUVPLGtCQUEwQztBQUMvQyxlQUFPLEtBQUssT0FBTyxrQkFBa0IsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBO0FBQUE7OztBQ3JDQSxJQUFBQyxLQUNBQyxPQUVhO0FBSGI7QUFBQTtBQUFBO0FBQUEsSUFBQUQsTUFBb0I7QUFDcEIsSUFBQUMsUUFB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UTtBQUN0RCxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBQ0Esd0JBQXdCLENBQUMsZUFBZTtBQUN0QyxRQUFJLHVCQUF1QjtBQUN6QixZQUFNLElBQUksTUFBTSx1Q0FBdUM7QUFBQSxJQUN6RDtBQUNBLDRCQUF3QjtBQUN4Qix5QkFBcUIsc0JBQXNCLFVBQVU7QUFDckQsV0FBTztBQUFBLEVBQ1Q7QUFBQSxFQUNBLHNCQUFzQixDQUFDLHFCQUFxQjtBQUMxQyxRQUFJLHFCQUFxQjtBQUN2QixZQUFNLElBQUksTUFBTSxzQ0FBc0M7QUFBQSxJQUN4RDtBQUNBLDBCQUFzQjtBQUN0Qix5QkFBcUIsb0JBQW9CLGdCQUFnQjtBQUN6RCxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBQ0EsNEJBQTRCLENBQUMsMkJBQTJCO0FBQ3RELFFBQUksMkJBQTJCO0FBQzdCLFlBQU0sSUFBSSxNQUFNLDZDQUE2QztBQUFBLElBQy9EO0FBQ0EsZ0NBQTRCO0FBQzVCLHlCQUFxQiwwQkFBMEIsc0JBQXNCO0FBQ3JFLFdBQU87QUFBQSxFQUNUO0FBQUEsRUFDQSxtQkFBbUIsQ0FBQ0MsbUJBQWtCO0FBQ3BDLFFBQUksa0JBQWtCO0FBQ3BCLFlBQU0sSUFBSSxNQUFNLG1DQUFtQztBQUFBLElBQ3JEO0FBQ0EsUUFBSSwwQkFBMEI7QUFDNUIsWUFBTSxJQUFJLE1BQU0sNERBQTREO0FBQUEsSUFDOUU7QUFFQSx1QkFBbUI7QUFDbkIseUJBQXFCLGlCQUFpQkEsY0FBYTtBQUNuRCxXQUFPO0FBQUEsRUFDVDtBQUFBLEVBQ0EsZUFBZSxDQUFDLGNBQWM7QUFDNUIsUUFBSSxjQUFjO0FBQ2hCLFlBQU0sSUFBSSxNQUFNLDhCQUE4QjtBQUFBLElBQ2hEO0FBRUEsbUJBQWU7QUFDZix5QkFBcUIsYUFBYSxTQUFTO0FBQzNDLFdBQU87QUFBQSxFQUNUO0FBQ0Y7QUFFQSx3REFBNEIsS0FBSyxPQUFNQyxZQUFVO0FBQy9DLFNBQU8sTUFBTUEsUUFBTyxLQUFLLGFBQWE7QUFDeEMsQ0FBQyxFQUFFLEtBQUssTUFBTTtBQUNaLHVCQUFxQixjQUFjO0FBQ3JDLENBQUMsRUFBRSxNQUFNLENBQUMsVUFBVTtBQUNsQixVQUFRLE1BQU0sb0RBQW9EO0FBQ2xFLFVBQVEsTUFBTSxLQUFLO0FBQ3JCLENBQUM7IiwKICAibmFtZXMiOiBbInlhbWwiLCAiZnMiLCAicGF0aCIsICJmcyIsICJwYXRoIiwgInBhdGgiLCAicmVzb2x2ZSIsICJwYXRoIiwgImltcG9ydF9zZGsiLCAidG9vbHNQcm92aWRlciIsICJtb2R1bGUiXQp9Cg==
