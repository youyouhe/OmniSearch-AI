import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { Language } from "../translations";

export class GeminiService {
  private ai: GoogleGenAI;
  private model: string = 'gemini-3-flash-preview';

  constructor() {
    // API Key is managed via environment variable as per guidelines
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }

  async generateResponse(
    userMessage: string,
    history: { role: string; content: string }[] = [],
    language: Language = 'en'
  ): Promise<{ text: string; command?: string; mockData?: any }> {
    try {
        // Append language instruction
        const langInstruction = language === 'zh' 
          ? "\nIMPORTANT: Please respond to the user's explanation in Chinese (Simplified). The commands and JSON keys must remain in English." 
          : "";

        const finalSystemPrompt = SYSTEM_PROMPT + langInstruction;

        const response: GenerateContentResponse = await this.ai.models.generateContent({
            model: this.model,
            config: {
                systemInstruction: finalSystemPrompt,
                temperature: 0.2, 
            },
            contents: [
                ...history.map(h => ({
                    role: h.role,
                    parts: [{ text: h.content }]
                })),
                {
                    role: 'user',
                    parts: [{ text: userMessage }]
                }
            ]
        });

        const fullText = response.text || "";
        
        // Extract Command
        const commandMatch = fullText.match(/```powershell([\s\S]*?)```/);
        const command = commandMatch ? commandMatch[1].trim() : undefined;

        // Extract Mock JSON
        const jsonMatch = fullText.match(/```json([\s\S]*?)```/);
        let mockData = undefined;
        if (jsonMatch) {
            try {
                mockData = JSON.parse(jsonMatch[1].trim());
            } catch (e) {
                console.error("Failed to parse mock JSON from LLM", e);
            }
        }

        // Clean text for display (remove the raw blocks)
        const cleanText = fullText
            .replace(/```powershell[\s\S]*?```/, '')
            .replace(/```json[\s\S]*?```/, '')
            .trim();

        return {
            text: cleanText,
            command,
            mockData
        };

    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
  }
}

export const geminiService = new GeminiService();