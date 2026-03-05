import { Ollama } from "ollama";
import type { Message } from "../core/types.js";
import { log } from "../utils/logger.js";

export class OllamaAI {
  private client: Ollama;
  private model: string;

  constructor(model: string, host: string) {
    this.model = model;
    this.client = new Ollama({ host });
    log.debug(`Ollama AI configured → model: ${model}, host: ${host}`);
  }

  /** Send the full conversation to Ollama and return the assistant's reply */
  async chat(messages: Message[]): Promise<string> {
    try {
      const response = await this.client.chat({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
      });
      return response.message.content.trim();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes("ECONNREFUSED")) {
        log.error(
          "Cannot reach Ollama. Make sure it is running (ollama serve)."
        );
        return "I'm afraid I can't reach my brain at the moment, sir. Please ensure Ollama is running.";
      }
      log.error(`Ollama error: ${msg}`);
      return "My apologies — I encountered an issue processing that request.";
    }
  }

  /** Stream a response token by token (returns async generator) */
  async *chatStream(
    messages: Message[]
  ): AsyncGenerator<string, void, unknown> {
    try {
      const stream = await this.client.chat({
        model: this.model,
        messages: messages.map((m) => ({
          role: m.role,
          content: m.content,
        })),
        stream: true,
      });
      for await (const chunk of stream) {
        yield chunk.message.content;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      log.error(`Ollama stream error: ${msg}`);
      yield "I seem to have lost my train of thought, sir.";
    }
  }

  /** Check if Ollama is reachable and the model is available */
  async healthCheck(): Promise<{ ok: boolean; error?: string }> {
    try {
      const models = await this.client.list();
      const available = models.models.map((m) => m.name);
      // Model names from ollama list can include ":latest"
      const found = available.some(
        (n) => n === this.model || n.startsWith(this.model + ":")
      );
      if (!found) {
        return {
          ok: false,
          error: `Model "${this.model}" not found. Available: ${available.join(", ")}. Run: ollama pull ${this.model}`,
        };
      }
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: "Cannot connect to Ollama. Run: ollama serve",
      };
    }
  }
}
