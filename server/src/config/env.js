import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const envFilePath = path.resolve(__dirname, '..', '..', '.env');

const PLACEHOLDER_KEY = 'your_gemini_api_key_here';

function cleanEnvValue(value) {
  return String(value || '')
    .trim()
    .replace(/^['"]|['"]$/g, '');
}

/**
 * Reloads server/.env cleanly on demand so updating GEMINI_API_KEY takes effect immediately.
 */
export function getEnv() {
  dotenv.config({ path: envFilePath, override: true });

  return {
    port: Number(process.env.PORT) || 5000,
    nodeEnv: process.env.NODE_ENV || 'development',
    clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    geminiApiKey: cleanEnvValue(process.env.GEMINI_API_KEY),
    geminiModel: cleanEnvValue(process.env.GEMINI_MODEL) || 'gemini-2.5-flash',
    geminiFallbackModels: [
      'gemini-2.5-flash',
      'gemini-2.5-flash-lite',
      'gemini-2.0-flash',
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash',
    ],
    mongodbUri: cleanEnvValue(process.env.MONGODB_URI),
    maxUploadBytes: 8 * 1024 * 1024,
  };
}

export function isGeminiConfigured() {
  const { geminiApiKey } = getEnv();
  return Boolean(geminiApiKey && geminiApiKey !== PLACEHOLDER_KEY);
}
