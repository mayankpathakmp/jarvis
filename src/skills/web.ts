import axios from "axios";
import * as cheerio from "cheerio";
import type { Skill } from "../core/types.js";

async function webSearch(
  _params: Record<string, string>,
  query: string
): Promise<string> {
  // Extract the actual search query
  const searchQuery = query
    .replace(/^(?:search|google|look up|find|search for|search the web for)\s*/i, "")
    .trim();

  try {
    // Use DuckDuckGo instant answer API (no key required)
    const { data } = await axios.get("https://api.duckduckgo.com/", {
      params: {
        q: searchQuery,
        format: "json",
        no_html: 1,
        skip_disambig: 1,
      },
      timeout: 8000,
    });

    const results: string[] = [];

    if (data.AbstractText) {
      results.push(data.AbstractText);
    }
    if (data.Answer) {
      results.push(data.Answer);
    }
    if (results.length === 0 && data.RelatedTopics?.length > 0) {
      const top = data.RelatedTopics.slice(0, 3);
      for (const topic of top) {
        if (topic.Text) results.push(topic.Text);
      }
    }

    if (results.length > 0) {
      return results.join("\n\n");
    }

    return `I searched for "${searchQuery}" but couldn't find a concise answer. You might want to check a browser for more detailed results.`;
  } catch (err) {
    return `Web search failed: ${err instanceof Error ? err.message : String(err)}`;
  }
}

async function getWeather(
  params: Record<string, string>
): Promise<string> {
  const city = params["city"] || "auto";
  try {
    // wttr.in — free, no API key
    const { data } = await axios.get(`https://wttr.in/${encodeURIComponent(city)}?format=j1`, {
      timeout: 8000,
    });
    const current = data.current_condition?.[0];
    if (!current) return "Couldn't parse weather data.";

    const desc = current.weatherDesc?.[0]?.value || "Unknown";
    const tempC = current.temp_C;
    const feelsLike = current.FeelsLikeC;
    const humidity = current.humidity;
    const location = data.nearest_area?.[0]?.areaName?.[0]?.value || city;

    return `Weather in ${location}: ${desc}, ${tempC}°C (feels like ${feelsLike}°C), humidity ${humidity}%.`;
  } catch {
    return "I couldn't fetch the weather right now.";
  }
}

async function getNews(): Promise<string> {
  try {
    // Scrape top headlines from a lightweight source
    const { data } = await axios.get("https://lite.cnn.com/", {
      timeout: 8000,
    });
    const $ = cheerio.load(data);
    const headlines: string[] = [];
    $("li a").each((_i, el) => {
      const text = $(el).text().trim();
      if (text && headlines.length < 5) headlines.push(`• ${text}`);
    });
    if (headlines.length === 0) return "Couldn't fetch headlines.";
    return `Top headlines:\n${headlines.join("\n")}`;
  } catch {
    return "I wasn't able to fetch the news at this time.";
  }
}

async function defineWord(params: Record<string, string>): Promise<string> {
  const word = params["word"];
  if (!word) return "Please specify a word to define.";
  try {
    const { data } = await axios.get(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
      { timeout: 8000 }
    );
    const entry = data?.[0];
    if (!entry) return `No definition found for "${word}".`;
    const meaning = entry.meanings?.[0];
    const def = meaning?.definitions?.[0]?.definition;
    return `${word} (${meaning?.partOfSpeech}): ${def}`;
  } catch {
    return `I couldn't find a definition for "${word}".`;
  }
}

// ─── Skill Definitions ───

export const webSearchSkill: Skill = {
  name: "web-search",
  description: "Search the web using DuckDuckGo",
  patterns: [
    /^(?:search|google|look up)\s+(?:for\s+)?/i,
    /^search the web for\s+/i,
  ],
  execute: webSearch,
};

export const weatherSkill: Skill = {
  name: "weather",
  description: "Get current weather for a city",
  patterns: [
    /weather\s+(?:in|for|at)\s+(?<city>[\w\s]+)/i,
    /(?:how(?:'s| is) the )?weather\b/i,
  ],
  execute: getWeather,
};

export const newsSkill: Skill = {
  name: "news",
  description: "Get top news headlines",
  patterns: [
    /\b(?:news|headlines|what(?:'s| is) (?:happening|going on))\b/i,
  ],
  execute: getNews,
};

export const defineSkill: Skill = {
  name: "define",
  description: "Define a word",
  patterns: [
    /\bdefine\s+(?<word>\w+)/i,
    /\bwhat does\s+(?<word>\w+)\s+mean\b/i,
    /\bmeaning of\s+(?<word>\w+)/i,
  ],
  execute: defineWord,
};

export const webSkills: Skill[] = [
  webSearchSkill,
  weatherSkill,
  newsSkill,
  defineSkill,
];
