import { exec } from "child_process";
import { promisify } from "util";
import type { Skill } from "../core/types.js";

const run = promisify(exec);

async function openApp(params: Record<string, string>): Promise<string> {
  const app = params["app"] || "Finder";
  try {
    await run(`open -a "${app}"`);
    return `Opened ${app}.`;
  } catch {
    return `I couldn't find an application called "${app}".`;
  }
}

async function getVolume(): Promise<string> {
  const { stdout } = await run(
    "osascript -e 'output volume of (get volume settings)'"
  );
  return `Current volume is ${stdout.trim()}%.`;
}

async function setVolume(params: Record<string, string>): Promise<string> {
  const level = parseInt(params["level"], 10);
  if (isNaN(level) || level < 0 || level > 100)
    return "Volume must be between 0 and 100.";
  await run(`osascript -e 'set volume output volume ${level}'`);
  return `Volume set to ${level}%.`;
}

async function getBattery(): Promise<string> {
  try {
    const { stdout } = await run("pmset -g batt");
    const match = stdout.match(/(\d+)%/);
    const charging = stdout.includes("AC Power");
    if (match) {
      return `Battery is at ${match[1]}%${charging ? " and charging" : ""}.`;
    }
    return "I couldn't read the battery status.";
  } catch {
    return "Battery information is unavailable on this system.";
  }
}

async function getUptime(): Promise<string> {
  const { stdout } = await run("uptime");
  return `System uptime: ${stdout.trim()}`;
}

async function lockScreen(): Promise<string> {
  await run(
    'osascript -e \'tell application "System Events" to keystroke "q" using {control down, command down}\''
  );
  return "Locking the screen now.";
}

async function emptyTrash(): Promise<string> {
  await run(
    "osascript -e 'tell application \"Finder\" to empty trash'"
  );
  return "Trash has been emptied.";
}

async function toggleDarkMode(): Promise<string> {
  await run(
    `osascript -e 'tell application "System Events" to tell appearance preferences to set dark mode to not dark mode'`
  );
  return "Dark mode toggled.";
}

// ─── Skill Definitions ───

export const openAppSkill: Skill = {
  name: "open-app",
  description: "Open a macOS application",
  patterns: [
    /(?:open|launch|start|run)\s+(?:the\s+)?(?:app\s+)?(?<app>[\w\s]+)/i,
  ],
  execute: openApp,
};

export const volumeGetSkill: Skill = {
  name: "get-volume",
  description: "Check current volume level",
  patterns: [
    /(?:what(?:'s| is) the |check |current |get )?\bvolume\b(?! (?:to|at))/i,
  ],
  execute: getVolume,
};

export const volumeSetSkill: Skill = {
  name: "set-volume",
  description: "Set volume to a specific level",
  patterns: [
    /(?:set|change)\s+(?:the\s+)?volume\s+(?:to|at)\s+(?<level>\d+)/i,
    /volume\s+(?:to|at)\s+(?<level>\d+)/i,
  ],
  execute: setVolume,
};

export const batterySkill: Skill = {
  name: "battery",
  description: "Check battery status",
  patterns: [/\bbatter(?:y|ies)\b/i],
  execute: getBattery,
};

export const uptimeSkill: Skill = {
  name: "uptime",
  description: "Show system uptime",
  patterns: [/\buptime\b/i],
  execute: getUptime,
};

export const lockScreenSkill: Skill = {
  name: "lock-screen",
  description: "Lock the screen",
  patterns: [/\block\s+(?:the\s+)?screen\b/i, /\block\s+(?:my\s+)?(?:mac|computer)\b/i],
  execute: lockScreen,
};

export const emptyTrashSkill: Skill = {
  name: "empty-trash",
  description: "Empty the trash",
  patterns: [/\bempty\s+(?:the\s+)?trash\b/i],
  execute: emptyTrash,
};

export const darkModeSkill: Skill = {
  name: "dark-mode",
  description: "Toggle dark/light mode",
  patterns: [
    /\b(?:toggle|switch)\s+(?:to\s+)?dark\s*mode\b/i,
    /\bdark\s*mode\b/i,
  ],
  execute: toggleDarkMode,
};

export const systemSkills: Skill[] = [
  openAppSkill,
  volumeGetSkill,
  volumeSetSkill,
  batterySkill,
  uptimeSkill,
  lockScreenSkill,
  emptyTrashSkill,
  darkModeSkill,
];
