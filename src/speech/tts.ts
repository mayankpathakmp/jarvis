import say from "say";

/**
 * Speak text aloud using the system TTS engine.
 * Uses macOS 'say' under the hood.
 */
export function speak(text: string): Promise<void> {
  return new Promise((resolve, reject) => {
    // Strip markdown-style formatting for cleaner speech
    const clean = text
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/`(.+?)`/g, "$1")
      .replace(/[#*_~]/g, "")
      .replace(/\n+/g, ". ");

    say.speak(clean, undefined, undefined, (err) => {
      if (err) {
        reject(err);
      } else {
        resolve();
      }
    });
  });
}

/** Stop any ongoing speech */
export function stopSpeaking(): void {
  say.stop();
}
