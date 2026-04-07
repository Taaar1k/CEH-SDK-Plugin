import * as fs from 'fs';
import * as path from 'path';

export class FileOps {
  private readonly workspaceRoot: string;

  constructor(workspaceRoot: string) {
    this.workspaceRoot = path.resolve(workspaceRoot);
  }

  private validatePath(filePath: string): string {
    const fullPath = path.resolve(this.workspaceRoot, filePath);
    if (!fullPath.startsWith(this.workspaceRoot)) {
      throw new Error('Access Denied: Path traversal detected.');
    }
    return fullPath;
  }

  public readFileSafe(filePath: string): string {
    const fullPath = this.validatePath(filePath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`File not found: ${filePath}`);
    }
    return fs.readFileSync(fullPath, 'utf8');
  }

  public writeFileSafe(filePath: string, content: string): void {
    const fullPath = this.validatePath(filePath);
    const dir = path.dirname(fullPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(fullPath, content, 'utf8');
  }

  public extractOutline(content: string): string {
    // Простий парсер для виокремлення сигнатур класів/функцій/інтерфейсів
    const pattern = /^(?:\s*export\s+)?(class|interface|type|function|const|let|var)\s+(\w+)\s*[\{\(]/gm;
    let match;
    const lines: string[] = [];
    
    while ((match = pattern.exec(content)) !== null) {
      lines.push(match[0].trim());
    }
    
    return lines.join('\n');
  }

  public fileExists(filePath: string): boolean {
    const fullPath = this.validatePath(filePath);
    return fs.existsSync(fullPath);
  }
}