import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";
import { Language } from "../translations";
import { LLMConfig } from "../types";

export class LLMService {
  
  // --- Private Helpers ---

  private getLanguageInstruction(language: Language): string {
    return language === 'zh' 
      ? "\nIMPORTANT: Please respond to the user's explanation in Chinese (Simplified). The commands and JSON keys must remain in English." 
      : "";
  }

  private parseResponse(fullText: string): { text: string; command?: string; mockData?: any } {
    const commandMatch = fullText.match(/```powershell([\s\S]*?)```/);
    const command = commandMatch ? commandMatch[1].trim() : undefined;

    const jsonMatch = fullText.match(/```json([\s\S]*?)```/);
    let mockData = undefined;
    if (jsonMatch) {
        try {
            mockData = JSON.parse(jsonMatch[1].trim());
        } catch (e) {
            console.error("Failed to parse mock JSON from LLM", e);
        }
    }

    const cleanText = fullText
        .replace(/```powershell[\s\S]*?```/, '')
        .replace(/```json[\s\S]*?```/, '')
        .trim();

    return { text: cleanText, command, mockData };
  }

  // --- Main Generation Method ---

  async generateResponse(
    userMessage: string,
    history: { role: string; content: string }[] = [],
    language: Language,
    config: LLMConfig
  ): Promise<{ text: string; command?: string; mockData?: any }> {
    
    const finalSystemPrompt = SYSTEM_PROMPT + this.getLanguageInstruction(language);

    if (config.provider === 'gemini') {
      return this.generateGemini(userMessage, history, finalSystemPrompt, config);
    } else {
      return this.generateOpenAICompatible(userMessage, history, finalSystemPrompt, config);
    }
  }

  // --- Gemini Implementation ---

  private async generateGemini(
    userMessage: string,
    history: { role: string; content: string }[],
    systemPrompt: string,
    config: LLMConfig
  ) {
    if (!config.apiKey) throw new Error("Gemini API Key is missing.");

    const ai = new GoogleGenAI({ apiKey: config.apiKey });
    
    try {
      const response: GenerateContentResponse = await ai.models.generateContent({
        model: config.model || 'gemini-3-flash-preview',
        config: {
          systemInstruction: systemPrompt,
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

      return this.parseResponse(response.text || "");
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }
  }

  // --- OpenAI Compatible Implementation (DeepSeek / OpenRouter) ---

  private async generateOpenAICompatible(
    userMessage: string,
    history: { role: string; content: string }[],
    systemPrompt: string,
    config: LLMConfig
  ) {
    if (!config.apiKey) throw new Error(`${config.provider} API Key is missing.`);

    let baseUrl = '';
    if (config.provider === 'deepseek') {
      baseUrl = 'https://api.deepseek.com/chat/completions';
    } else if (config.provider === 'openrouter') {
      baseUrl = 'https://openrouter.ai/api/v1/chat/completions';
    }

    const messages = [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: userMessage }
    ];

    try {
      const response = await fetch(baseUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${config.apiKey}`,
          ...(config.provider === 'openrouter' ? {
            'HTTP-Referer': window.location.origin, // Required by OpenRouter
            'X-Title': 'OmniSearch AI'
          } : {})
        },
        body: JSON.stringify({
          model: config.model,
          messages: messages,
          temperature: 0.2,
          stream: false
        })
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`API Error ${response.status}: ${errText}`);
      }

      const data = await response.json();
      const content = data.choices?.[0]?.message?.content || "";
      
      return this.parseResponse(content);

    } catch (error) {
      console.error(`${config.provider} API Error:`, error);
      throw error;
    }
  }
}

export const llmService = new LLMService();