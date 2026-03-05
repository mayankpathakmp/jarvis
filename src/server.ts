import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { Jarvis } from "./core/engine.js";
import { systemSkills, webSkills, utilitySkills } from "./skills/index.js";
import { OllamaAI } from "./ai/ollama.js";
import { log } from "./utils/logger.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  log.banner();

  const jarvis = new Jarvis({ ttsEnabled: false }); // TTS handled by browser

  // Register skills
  [...systemSkills, ...webSkills, ...utilitySkills].forEach((s) =>
    jarvis.registerSkill(s)
  );

  // Health check
  const ai = new OllamaAI(
    jarvis.getConfig().ollamaModel,
    jarvis.getConfig().ollamaHost
  );
  const health = await ai.healthCheck();
  if (!health.ok) {
    log.error(health.error!);
  } else {
    log.info(`Ollama connected ✓ — model: ${jarvis.getConfig().ollamaModel}`);
  }

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use(express.static(path.join(__dirname, "..", "public")));

  // Chat endpoint
  app.post("/api/chat", async (req, res) => {
    const { message } = req.body;
    if (!message || typeof message !== "string") {
      res.status(400).json({ error: "Message is required" });
      return;
    }
    try {
      const response = await jarvis.process(message);
      res.json({
        text: response.text,
        skill: response.skill || null,
        timestamp: response.timestamp,
      });
    } catch (err) {
      log.error(`API error: ${err}`);
      res.status(500).json({ error: "Internal server error" });
    }
  });

  // Health endpoint
  app.get("/api/health", async (_req, res) => {
    const h = await ai.healthCheck();
    res.json({ ollama: h.ok, model: jarvis.getConfig().ollamaModel });
  });

  // Reset conversation
  app.post("/api/reset", (_req, res) => {
    jarvis.resetContext();
    res.json({ ok: true });
  });

  const port = jarvis.getConfig().webPort;
  app.listen(port, () => {
    log.info(`JARVIS Web UI → http://localhost:${port}`);
    log.info('Press Ctrl+C to shut down.\n');
  });
}

startServer().catch((err) => {
  log.error(`Server failed: ${err}`);
  process.exit(1);
});
