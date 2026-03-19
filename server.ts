/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import { createServer as createViteServer } from 'vite';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

async function generateAICommentary(multiplier: number, status: string) {
  try {
    const prompt = status === 'PLAYING' 
      ? `Generate a short, energetic IPL-style cricket commentary (Hindi + English mix) for a multiplier of ${multiplier.toFixed(2)}x. The ball is still in the air!`
      : `Generate a short, dramatic IPL-style cricket commentary (Hindi + English mix) for a crash at ${multiplier.toFixed(2)}x. The player is OUT!`;
    
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });
    return response.text || "What a match!";
  } catch (error) {
    return "The crowd is going wild!";
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Game State
  let gameStatus = 'WAITING';
  let multiplier = 1.0;
  let crashPoint = 1.0;
  let startTime = Date.now();
  let clients: Set<WebSocket> = new Set();
  let commentary: string[] = [];

  const broadcast = (data: any) => {
    const message = JSON.stringify(data);
    clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(message);
      }
    });
  };

  // Game Loop
  const runGame = async () => {
    while (true) {
      // Waiting Phase
      gameStatus = 'WAITING';
      multiplier = 1.0;
      crashPoint = generateCrashPoint();
      startTime = Date.now();
      commentary = ["The next over is about to start! Get your bets ready!"];
      broadcast({ type: 'GAME_STATE', status: gameStatus, multiplier, crashPoint, startTime, commentary });
      await new Promise((r) => setTimeout(r, 5000));

      // Playing Phase
      gameStatus = 'PLAYING';
      broadcast({ type: 'GAME_STATE', status: gameStatus, multiplier, crashPoint, startTime });
      
      const gameStart = Date.now();
      let lastCommentaryTime = 0;

      while (gameStatus === 'PLAYING') {
        const elapsed = (Date.now() - gameStart) / 1000;
        multiplier = Math.pow(Math.E, 0.06 * elapsed); // Exponential growth
        
        if (multiplier >= crashPoint) {
          gameStatus = 'CRASHED';
          const finalCommentary = await generateAICommentary(multiplier, 'CRASHED');
          commentary.push(finalCommentary);
          break;
        }

        // Periodic AI Commentary
        if (Date.now() - lastCommentaryTime > 3000) {
          const newCommentary = await generateAICommentary(multiplier, 'PLAYING');
          commentary.push(newCommentary);
          broadcast({ type: 'COMMENTARY', text: newCommentary });
          lastCommentaryTime = Date.now();
        }
        
        broadcast({ type: 'TICK', multiplier });
        await new Promise((r) => setTimeout(r, 100));
      }

      // Crashed Phase
      broadcast({ type: 'GAME_STATE', status: gameStatus, multiplier, crashPoint, startTime, commentary });
      await new Promise((r) => setTimeout(r, 3000));
    }
  };

  function generateCrashPoint() {
    const r = Math.random();
    // 99% RTP logic roughly
    return Math.max(1.0, 0.99 / (1 - r));
  }

  runGame();

  // Vite Middleware
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });

  // WebSocket Server
  const wss = new WebSocketServer({ server });
  wss.on('connection', (ws) => {
    clients.add(ws);
    ws.send(JSON.stringify({ type: 'GAME_STATE', status: gameStatus, multiplier, crashPoint, startTime }));
    
    ws.on('close', () => clients.delete(ws));
  });
}

startServer();
