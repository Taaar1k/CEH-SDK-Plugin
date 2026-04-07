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
exports.StateManager = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class StateManager {
    statePath;
    constructor(workspaceRoot) {
        this.statePath = path.join(workspaceRoot, '.ceh-state.json');
    }
    getState() {
        if (!fs.existsSync(this.statePath)) {
            return this.resetState();
        }
        const content = fs.readFileSync(this.statePath, 'utf8');
        try {
            return JSON.parse(content);
        }
        catch (e) {
            console.error('Помилка парсингу .ceh-state.json, скидаю до початкового стану.');
            return this.resetState();
        }
    }
    updateState(newState) {
        const tempPath = this.statePath + '.tmp';
        try {
            // Атомарний запис через тимчасовий файл
            fs.writeFileSync(tempPath, JSON.stringify(newState, null, 2), 'utf8');
            fs.renameSync(tempPath, this.statePath);
        }
        catch (e) {
            throw new Error(`Неможливо оновити стан: ${e instanceof Error ? e.message : String(e)}`);
        }
    }
    resetState() {
        const initialState = {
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
exports.StateManager = StateManager;
