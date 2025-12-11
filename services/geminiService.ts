import { GoogleGenAI } from "@google/genai";
import { AttendanceRecord } from "../types";

const getClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    console.warn("API Key not found in environment variables");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const refineLeaveReason = async (rawInput: string): Promise<string> => {
  const ai = getClient();
  if (!ai) return rawInput;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Reword the following leave request reason to be more professional and concise for a workplace environment. Just return the refined text, nothing else. Input: "${rawInput}"`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return rawInput;
  }
};

export const generateAdminReport = async (records: AttendanceRecord[]): Promise<string> => {
  const ai = getClient();
  if (!ai) return "AI Service Unavailable. Please check API Key.";

  try {
    // Simplify data for the prompt to save tokens
    const simpleRecords = records.map(r => `${r.userName}: ${r.status} on ${r.date}`).join('\n');
    
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `You are a school administrator assistant. Analyze the following attendance brief and provide a 2-sentence executive summary highlighting any issues with lateness or absenteeism. Data:\n${simpleRecords}`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate report.";
  }
};