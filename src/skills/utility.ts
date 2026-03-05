import type { Skill } from "../core/types.js";

async function getDateTime(): Promise<string> {
  const now = new Date();
  return `It is ${now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  })} on ${now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })}.`;
}

async function getTime(): Promise<string> {
  const now = new Date();
  return `The current time is ${now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  })}.`;
}

async function getDate(): Promise<string> {
  const now = new Date();
  return `Today is ${now.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })}.`;
}

async function calculate(
  params: Record<string, string>
): Promise<string> {
  const expr = params["expr"];
  if (!expr) return "Please provide a mathematical expression.";
  try {
    // Safe math eval — only allow numbers and operators
    if (!/^[\d\s+\-*/().%^]+$/.test(expr)) {
      return "I can only evaluate numerical expressions.";
    }
    const sanitised = expr.replace(/\^/g, "**");
    const result = new Function(`return (${sanitised})`)();
    return `${expr} = ${result}`;
  } catch {
    return `I couldn't calculate "${expr}".`;
  }
}

async function tellJoke(): Promise<string> {
  const jokes = [
    "Why do programmers prefer dark mode? Because light attracts bugs.",
    "There are only 10 types of people in the world: those who understand binary and those who don't.",
    "A SQL query walks into a bar, sees two tables, and asks... 'Can I JOIN you?'",
    "Why was the JavaScript developer sad? Because he didn't Node how to Express himself.",
    "I'd tell you a UDP joke, but you might not get it.",
    "What's a pirate's favourite programming language? R!",
    "How many programmers does it take to change a light bulb? None. That's a hardware problem.",
  ];
  return jokes[Math.floor(Math.random() * jokes.length)];
}

// ─── Skill definitions ───

export const dateTimeSkill: Skill = {
  name: "datetime",
  description: "Get current date and time",
  patterns: [
    /\bwhat(?:'s| is) the date and time\b/i,
    /\bdate and time\b/i,
  ],
  execute: getDateTime,
};

export const timeSkill: Skill = {
  name: "time",
  description: "Get current time",
  patterns: [
    /\bwhat(?:'s| is) the time\b/i,
    /\bwhat time is it\b/i,
    /\bcurrent time\b/i,
  ],
  execute: getTime,
};

export const dateSkill: Skill = {
  name: "date",
  description: "Get today's date",
  patterns: [
    /\bwhat(?:'s| is) (?:today(?:'s)?|the) date\b/i,
    /\bwhat day is it\b/i,
    /\btoday(?:'s)? date\b/i,
  ],
  execute: getDate,
};

export const calcSkill: Skill = {
  name: "calculate",
  description: "Evaluate a math expression",
  patterns: [
    /(?:calculate|compute|eval(?:uate)?|what(?:'s| is))\s+(?<expr>[\d\s+\-*/().%^]+)/i,
    /^(?<expr>[\d\s+\-*/().%^]+)$/,
  ],
  execute: calculate,
};

export const jokeSkill: Skill = {
  name: "joke",
  description: "Tell a joke",
  patterns: [/\b(?:tell\s+(?:me\s+)?a\s+)?joke\b/i, /\bmake me laugh\b/i],
  execute: tellJoke,
};

export const utilitySkills: Skill[] = [
  timeSkill,
  dateSkill,
  dateTimeSkill,
  calcSkill,
  jokeSkill,
];
