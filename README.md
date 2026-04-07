# C.E.H. SDK Plugin

**Your autonomous AI coding assistant — fully local, no cloud.**

> *This plugin was generated entirely by an AI assistant.*

---

## What is this?

C.E.H. (Continuous Evolution Handler) is a self-improving AI agent system built for LM Studio. It orchestrates a team of specialized agents — Architect, Researcher, Coder, QA — to autonomously plan, write, test, and refine code without human intervention.

Think of it as your personal dev team that never sleeps, doesn’t need coffee, and learns from every mistake.

It integrates seamlessly with LM Studio via the official SDK and operates entirely on your machine. No telemetry. No cloud. Just pure local AI power.



## Prerequisites

- [LM Studio](https://lmstudio.ai/) (v0.2.17+ recommended)
- Node.js 18+ (for plugin development & testing)
- Git installed (used for versioning and commits)
- At least 4GB RAM free (for smooth agent operations)

## Quick Start

### 1. Install the Plugin

In LM Studio:
- Go to **Plugins → Manage Plugins**
- Click **"Install from Disk"**
- Navigate to your plugin folder (where `manifest.json` is located)
- Select `manifest.json` and install.

### 2. Restart LM Studio

The plugin loads automatically on startup — no config needed.

### 3. Start Coding with AI

In any chat:

> _"Build me a simple todo app that saves to local JSON."_ 

C.E.H. will:
- Plan the file structure ✅
- Generate `src/` files ✅
- Write and test the code ✅
- Commit changes via Git ✅
- Return you a working app — all without you lifting a finger.

## How It Works

```mermaid
graph LR
    A[User Request] --> B(C.E.H. Orchestrator)
    B --> C[Architect: Plans files]
    C --> D[Researcher: Finds examples/docs]
    D --> E[Coder: Writes code]
    E --> F[QA: Runs tests]
    F --> G{Pass?}
    G -- Yes --> H[Commit to Git & Return Result]
    G -- No --> E
```

### Agent Roles:
- **Orchestrator**: Manages the whole workflow — your project manager.
- **Architect**: Defines what files need to be created and their structure.
- **Researcher**: Searches codebases, docs, or examples to inform implementation.
- **Coder**: Writes actual code using `create_file`, `replace_block`, etc.
- **QA**: Runs test commands (e.g., `npm test`) and reports failures.
- **Ask Human**: Pauses the process if it needs approval — rare, but keeps you in control.

## Features

✅ Autonomous planning & execution
✅ Self-correcting code generation
✅ Git integration (commits every change)
✅ No external APIs or cloud dependencies
✅ Works with any local LLM (llama.cpp, Ollama, LM Studio models)
✅ Built-in type safety via TypeScript + Zod
✅ Easy to extend: Add new agents or tools in `/src/agents/`

## Configuration

No config files needed. All behavior is defined by prompts embedded in the code.

Want to customize? Edit `./src/agents/*.ts` — each agent has a clear prompt structure.

> ⚠️ **Warning**: This plugin modifies your workspace directory. Always backup important projects before use.

## 🛠️ What Currently Works

- [x] Plugin loads in LM Studio
- [x] All 6 agents are registered as tools
- [x] File creation, editing, and deletion
- [x] Git commits on successful code changes
- [x] Test execution via `ceh_qa`
- [x] Error recovery loop (QA → Coder → QA)
- [x] Semantic prompt injection for each agent

## 🐛 Known Issues

- [ ] No UI dashboard yet — all output is in chat logs.
- [ ] Large file operations can be slow on low-RAM machines.
- [ ] Agent prompts are hardcoded — future version will support `.yaml` config.
- [ ] No parallel agent execution (sequential only).

## 🚀 How to Run Locally (For Developers)

```bash
git clone https://github.com/your-username/ceh-plugin.git
cd ceh-plugin
npm install
tsc --build  # compiles src/ → dist/
```

Then point LM Studio to the plugin folder via **Install from Disk**.

## Roadmap

- [ ] Web dashboard for monitoring agent activity
- [ ] Configurable prompts via YAML
- [ ] Multi-project workspace support
- [ ] Memory system (stores learnings across sessions)
- [ ] Plugin marketplace integration
- [ ] LLM model switching per task

---

> 💡 **Note**: This plugin is designed for developers who want their AI to *do the work*, not just answer questions. Use responsibly — it doesn’t ask permission, it just ships code.

*Made with ❤️ by an AI that’s still learning.*