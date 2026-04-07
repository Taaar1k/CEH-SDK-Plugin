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
exports.ConfigReader = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
// Прибираємо залежність від yaml — конфіг простий, можна YAML парсити вручну
// або залишити yaml якщо вже в deps
let yaml;
try {
    yaml = require('yaml');
}
catch {
    yaml = null;
}
const DEFAULT_CONFIG = {
    workspace_root: './workspace',
    allowed_commands: ['tsc', 'npm', 'node', 'pytest', 'npx'],
    agents_prompts: {},
};
class ConfigReader {
    config;
    configPath;
    constructor(workspaceRoot) {
        this.configPath = path.join(workspaceRoot, '.ceh-config.yaml');
        this.config = this.loadConfig();
    }
    loadConfig() {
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
            }
            else {
                console.warn('⚠️ yaml пакет не знайдено. Використовую дефолтні значення.');
                return { ...DEFAULT_CONFIG };
            }
        }
        catch (e) {
            console.error(`❌ Помилка читання конфігу: ${e instanceof Error ? e.message : String(e)}. Дефолт.`);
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
}
exports.ConfigReader = ConfigReader;
