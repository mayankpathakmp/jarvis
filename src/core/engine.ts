import { v4 as uuidv4 } from "uuid";
import type {
  ConversationContext,
  JarvisConfig,
  JarvisResponse,
  Skill,
  SkillMatch,
} from "./types.js";
import { defaultConfig } from "./types.js";
import { OllamaAI } from "../ai/ollama.js";
import { speak } from "../speech/tts.js";
import { log } from "../utils/logger.js";

const SYSTEM_PROMPT = `You are JARVIS, an advanced AI assistant inspired by the AI from Iron Man.
You are witty, intelligent, and speak with a refined, slightly formal tone — like a British butler who also happens to be a genius.
Keep responses concise but helpful. Use dry humor when appropriate.
If the user asks you to do something you can't do, politely explain why.
You may address the user as "sir" or "ma'am" occasionally. Never break character.`;

export class Jarvis {
  private config: JarvisConfig;
  private ai: OllamaAI;
  private skills: Skill[] = [];
  private context: ConversationContext;

  constructor(config: Partial<JarvisConfig> = {}) {
    this.config = { ...defaultConfig, ...config };
    this.ai = new OllamaAI(this.config.ollamaModel, this.config.ollamaHost);
    this.context = {
      id: uuidv4(),
      messages: [{ role: "system", content: SYSTEM_PROMPT }],
      createdAt: new Date(),
    };
    log.info("JARVIS core initialised.");
  }

  /** Register a skill that JARVIS can invoke */
  registerSkill(skill: Skill): void {
    this.skills.push(skill);
    log.debug(`Skill registered: ${skill.name}`);
  }

  /** Try to match input to a registered skill */
  private matchSkill(input: string): SkillMatch | null {
    const lower = input.toLowerCase();
    for (const skill of this.skills) {
      for (const pattern of skill.patterns) {
        const match = lower.match(pattern);
        if (match) {
          const params: Record<string, string> = {};
          if (match.groups) {
            Object.assign(params, match.groups);
          }
          return { skill: skill.name, confidence: 1, params };
        }
      }
    }
    return null;
  }

  /** Process user input and return a response */
  async process(input: string): Promise<JarvisResponse> {
    log.user(input);

    // 1. Check for skill matches first
    const skillMatch = this.matchSkill(input);
    if (skillMatch) {
      const skill = this.skills.find((s) => s.name === skillMatch.skill)!;
      try {
        const result = await skill.execute(skillMatch.params, input);
        // Let the AI make the skill result sound like JARVIS
        const jarvisReply = await this.ai.chat([
          ...this.context.messages,
          {
            role: "user",
            content: `The user said: "${input}". I executed the "${skill.name}" skill and got this result: "${result}". Relay this information to the user in your JARVIS persona. Keep it concise.`,
          },
        ]);

        this.context.messages.push(
          { role: "user", content: input },
          { role: "assistant", content: jarvisReply }
        );

        const response: JarvisResponse = {
          text: jarvisReply,
          skill: skill.name,
          timestamp: new Date(),
        };

        log.jarvis(response.text);
        if (this.config.ttsEnabled) await speak(response.text);
        return response;
      } catch (err) {
        log.error(`Skill "${skill.name}" failed: ${err}`);
        // Fall through to AI-only response
      }
    }

    // 2. No skill matched — pure conversation with Ollama
    this.context.messages.push({ role: "user", content: input });
    const reply = await this.ai.chat(this.context.messages);
    this.context.messages.push({ role: "assistant", content: reply });

    const response: JarvisResponse = {
      text: reply,
      timestamp: new Date(),
    };

    log.jarvis(response.text);
    if (this.config.ttsEnabled) await speak(response.text);
    return response;
  }

  /** Reset conversation context */
  resetContext(): void {
    this.context = {
      id: uuidv4(),
      messages: [{ role: "system", content: SYSTEM_PROMPT }],
      createdAt: new Date(),
    };
    log.info("Conversation context reset.");
  }

  getConfig(): JarvisConfig {
    return { ...this.config };
  }
}
