/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export const generateCommentary = async (multiplier: number, shotType: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, energetic IPL-style cricket commentary (Hindi + English mix) for a ${shotType} with a current multiplier of ${multiplier.toFixed(2)}x. Keep it under 15 words.`,
    });
    return response.text || "What a shot!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The crowd is going wild!";
  }
};

export const getAIAdvice = async (userHistory: any) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Based on this player's betting history: ${JSON.stringify(userHistory)}, give a short 1-sentence advice in a friendly gaming tone. Suggest if they should be safer or take more risks.`,
    });
    return response.text || "Keep playing smart!";
  } catch (error) {
    return "Good luck for the next round!";
  }
};

export const moderateChat = async (text: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Moderate this chat message: "${text}". If it's toxic, offensive, or spam, return "REJECTED". Otherwise return "APPROVED".`,
    });
    return response.text?.includes("APPROVED") ?? true;
  } catch (error) {
    return true;
  }
};
