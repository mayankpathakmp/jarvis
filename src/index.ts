// Default entry point — launches CLI mode
export { Jarvis } from "./core/engine.js";
export type { JarvisConfig, JarvisResponse, Skill } from "./core/types.js";

// Auto-start CLI when run directly
import "./cli.js";
