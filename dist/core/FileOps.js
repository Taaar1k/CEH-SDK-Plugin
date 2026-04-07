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
exports.FileOps = void 0;
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
class FileOps {
    workspaceRoot;
    constructor(workspaceRoot) {
        this.workspaceRoot = path.resolve(workspaceRoot);
    }
    validatePath(filePath) {
        const fullPath = path.resolve(this.workspaceRoot, filePath);
        if (!fullPath.startsWith(this.workspaceRoot)) {
            throw new Error('Access Denied: Path traversal detected.');
        }
        return fullPath;
    }
    readFileSafe(filePath) {
        const fullPath = this.validatePath(filePath);
        if (!fs.existsSync(fullPath)) {
            throw new Error(`File not found: ${filePath}`);
        }
        return fs.readFileSync(fullPath, 'utf8');
    }
    writeFileSafe(filePath, content) {
        const fullPath = this.validatePath(filePath);
        const dir = path.dirname(fullPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(fullPath, content, 'utf8');
    }
    extractOutline(content) {
        // Простий парсер для виокремлення сигнатур класів/функцій/інтерфейсів
        const pattern = /^(?:\s*export\s+)?(class|interface|type|function|const|let|var)\s+(\w+)\s*[\{\(]/gm;
        let match;
        const lines = [];
        while ((match = pattern.exec(content)) !== null) {
            lines.push(match[0].trim());
        }
        return lines.join('\n');
    }
    fileExists(filePath) {
        const fullPath = this.validatePath(filePath);
        return fs.existsSync(fullPath);
    }
}
exports.FileOps = FileOps;
