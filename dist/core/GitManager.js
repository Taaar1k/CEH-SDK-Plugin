"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.GitManager = void 0;
const simple_git_1 = require("simple-git");
const path = __importStar(require("path"));
class GitManager {
    repoPath;
    git;
    constructor(workspaceRoot) {
        this.repoPath = path.resolve(workspaceRoot);
        const options = {
            baseDir: this.repoPath,
            binary: 'git',
            maxConcurrentProcesses: 6,
            trimmed: false,
        };
        this.git = (0, simple_git_1.simpleGit)(options);
    }
    async initIfNeeded() {
        try {
            const isGitRepo = await this.git.checkIsRepo();
            if (!isGitRepo) {
                await this.git.init();
                console.log('Git репозиторій ініціалізований.');
            }
        }
        catch (e) {
            throw new Error(`Помилка ініціалізації Git: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
    async commitCurrentState(message) {
        await this.initIfNeeded();
        await this.git.add('.');
        await this.git.commit(message);
        console.log(`Зміни збережено: ${message}`);
    }
    async resetToLastCommit() {
        await this.initIfNeeded();
        await this.git.reset(['--hard']);
        console.log('Відкат до останнього коміту виконано.');
    }
}
exports.GitManager = GitManager;
