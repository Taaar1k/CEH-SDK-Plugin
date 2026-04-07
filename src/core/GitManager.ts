import { simpleGit, SimpleGit } from 'simple-git';
import * as path from 'path';

export class GitManager {
  private readonly repoPath: string;
  private git: SimpleGit;

  constructor(workspaceRoot: string) {
    this.repoPath = path.resolve(workspaceRoot);
    
    const options = {
      baseDir: this.repoPath,
      binary: 'git',
      maxConcurrentProcesses: 6,
      trimmed: false,
    };
    
    this.git = simpleGit(options);
  }

  public async initIfNeeded(): Promise<void> {
    try {
      const isGitRepo = await this.git.checkIsRepo();
      if (!isGitRepo) {
        await this.git.init();
        console.log('Git репозиторій ініціалізований.');
      }
    } catch (e) {
      throw new Error(`Помилка ініціалізації Git: ${e instanceof Error ? e.message : String(e)}`);
    }
  }

  public async commitCurrentState(message: string): Promise<void> {
    await this.initIfNeeded();
    await this.git.add('.');
    await this.git.commit(message);
    console.log(`Зміни збережено: ${message}`);
  }

  public async resetToLastCommit(): Promise<void> {
    await this.initIfNeeded();
    await this.git.reset(['--hard']);
    console.log('Відкат до останнього коміту виконано.');
  }
}