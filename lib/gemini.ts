
import "server-only";
import { GoogleGenAI } from "@google/genai";

export function getGemini() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing.");
  }

  return new GoogleGenAI({ apiKey });
}

export const geminiModel =
  process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";
