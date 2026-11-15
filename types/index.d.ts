export type Skill = { name: string; description: string }
export type Server = { name: string; tools: number; isPlatform: boolean }
export type Snapshot = { skills: Skill[]; servers: Server[]; at: string }

declare module 'claude-code' {
  interface PluginState {
    'my-tools': { snap: Shaped<Snapshot | null> }
  }
}
