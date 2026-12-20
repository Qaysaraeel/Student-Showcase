// API routes shared by the local server (server.ts) and the Vercel function (api/index.ts).
// Relative imports carry .js: Vercel runs these files as plain ESM.
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import { registerAgentRoute } from './agentServer.js';
import { registerSiraRoute } from './siraServer.js';
import firebaseConfig from './firebase-applet-config.json' with { type: 'json' };

export function createApp() {
  const app = express();
  app.set('trust proxy', 1); // behind Vercel's proxy, req.ip must be the visitor's for the chat rate limit
  app.use(express.json());

  const apiKey = process.env.GEMINI_API_KEY || '';
  const ai = new GoogleGenAI({ apiKey, httpOptions: { headers: { 'User-Agent': 'aistudio-build' } } });
  registerAgentRoute(app, ai, apiKey, firebaseConfig.apiKey);
  registerSiraRoute(app, ai, apiKey);
  return app;
}
