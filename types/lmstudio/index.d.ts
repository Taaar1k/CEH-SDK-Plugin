// types/lmstudio/index.d.ts

export interface PluginContext {
  tools: {
    register(options: {
      name: string;
      description: string;
      parameters: any; // Zod schema
      handler: (params: any) => Promise<any>;
    }): void;
  };
}

export function plugin(config: {
  name: string;
  register(ctx: PluginContext): void;
}): void;
