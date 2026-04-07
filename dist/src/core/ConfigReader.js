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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConfigReader = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const yaml_1 = __importDefault(require("yaml"));
class ConfigReader {
    config;
    configPath;
    constructor(workspaceRoot) {
        this.configPath = path.join(workspaceRoot, '.ceh-config.yaml');
        this.loadConfig();
    }
    loadConfig() {
        if (!fs.existsSync(this.configPath)) {
            throw new Error(`Файл конфігурації не знайдено: ${this.configPath}`);
        }
        const configContent = fs.readFileSync(this.configPath, 'utf8');
        this.config = yaml_1.default.parse(configContent);
        if (!this.config.workspace_root || !this.config.allowed_commands || !this.config.agents_prompts) {
            throw new Error('Некоректний .ceh-config.yaml: відсутні обов’язкові поля');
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
}
exports.ConfigReader = ConfigReader;
