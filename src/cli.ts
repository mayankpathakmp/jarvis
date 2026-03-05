import * as readline from "readline";
import { Jarvis } from "./core/engine.js";
import { systemSkills, webSkills, utilitySkills } from "./skills/index.js";
import { OllamaAI } from "./ai/ollama.js";
import { log } from "./utils/logger.js";
import { stopSpeaking } from "./speech/tts.js";

async function main() {
  log.banner();

  const jarvis = new Jarvis();

  // Health check
  const ai = new OllamaAI(
    jarvis.getConfig().ollamaModel,
    jarvis.getConfig().ollamaHost
  );
  const health = await ai.healthCheck();
  if (!health.ok) {
    log.error(health.error!);
    log.info("JARVIS will still attempt to respond, but may fail.");
  } else {
    log.info(
      `Ollama connected ✓ — model: ${jarvis.getConfig().ollamaModel}`
    );
  }

  // Register all skills
  [...systemSkills, ...webSkills, ...utilitySkills].forEach((s) =>
    jarvis.registerSkill(s)
  );

  log.info('JARVIS is online. Type your command or say "exit" to quit.\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: "You ❯ ",
  });

  rl.prompt();

  rl.on("line", async (line) => {
    const input = line.trim();
    if (!input) {
      rl.prompt();
      return;
    }

    const lower = input.toLowerCase();
    if (["exit", "quit", "goodbye", "bye", "shut down"].includes(lower)) {
      log.jarvis(
        "Goodbye, sir. I'll be here if you need me."
      );
      stopSpeaking();
      process.exit(0);
    }

    if (lower === "reset") {
      jarvis.resetContext();
      rl.prompt();
      return;
    }

    if (lower === "help") {
      console.log(`
  Available commands:
    • Ask anything — JARVIS uses Ollama for conversation
    • "open <app>"          — Open a macOS app
    • "volume" / "set volume to 50" — Check/set volume
    • "battery"             — Check battery status
    • "uptime"              — System uptime
    • "lock screen"         — Lock your Mac
    • "dark mode"           — Toggle dark/light mode
    • "empty trash"         — Empty the trash
    • "weather in <city>"   — Current weather
    • "news"                — Top headlines
    • "search <query>"      — Web search
    • "define <word>"       — Word definition
    • "what time is it"     — Current time
    • "what's the date"     — Today's date
    • "calculate <expr>"    — Math calculation
    • "tell me a joke"      — Get a joke
    • "reset"               — Reset conversation
    • "exit"                — Quit JARVIS
      `);
      rl.prompt();
      return;
    }

    try {
      await jarvis.process(input);
    } catch (err) {
      log.error(`Unexpected error: ${err}`);
    }

    console.log();
    rl.prompt();
  });

  rl.on("close", () => {
    log.jarvis("Until next time, sir.");
    process.exit(0);
  });
}

main().catch((err) => {
  log.error(`Fatal: ${err}`);
  process.exit(1);
});
