export enum MessageRole {
  USER = 'user',
  ASSISTANT = 'assistant',
  SYSTEM = 'system'
}

export interface ChatMessage {
  id: string;
  role: MessageRole;
  content: string;
  timestamp: number;
  command?: string; // The extracted PowerShell/ES command
  mockData?: MockFileItem[]; // Simulated file results for visualization
}

export interface MockFileItem {
  name: string;
  path: string;
  size: number; // in bytes
  type: string; // extension
  date: string;
}

export interface GenerationState {
  isThinking: boolean;
  isStreaming: boolean;
}

export type LLMProvider = 'gemini' | 'deepseek' | 'openrouter';

export interface LLMConfig {
  provider: LLMProvider;
  apiKey: string;
  model: string;
}
