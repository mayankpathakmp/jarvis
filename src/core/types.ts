// ─── JARVIS Core Types ───

export interface JarvisConfig {
  name: string;
  ollamaModel: string;
  ollamaHost: string;
  ttsEnabled: boolean;
  webPort: number;
}

export const defaultConfig: JarvisConfig = {
  name: "JARVIS",
  ollamaModel: "llama3.2",
  ollamaHost: "http://localhost:11434",
  ttsEnabled: true,
  webPort: 3000,
};

export interface Message {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ConversationContext {
  id: string;
  messages: Message[];
  createdAt: Date;
}

export interface SkillMatch {
  skill: string;
  confidence: number;
  params: Record<string, string>;
}

export interface Skill {
  name: string;
  description: string;
  patterns: RegExp[];
  execute: (params: Record<string, string>, query: string) => Promise<string>;
}

export interface JarvisResponse {
  text: string;
  skill?: string;
  timestamp: Date;
}
