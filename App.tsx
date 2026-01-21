import React, { useState, useRef, useEffect } from 'react';
import { Send, Search, Sparkles, Bot, Settings } from 'lucide-react';
import { ChatMessage, MessageRole } from './types';
import { ChatMessageItem } from './components/ChatMessageItem';
import { llmService } from './services/llmService'; // Changed from geminiService
import { useSettings } from './contexts/SettingsContext';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Use config from context
  const { t, language, setSettingsOpen, currentLLMConfig } = useSettings();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    // Check if API key is missing for the current provider
    if (!currentLLMConfig.apiKey) {
      setSettingsOpen(true);
      // Optional: Add a system message telling user to add key
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: MessageRole.USER,
      content: input,
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const history = messages.map(m => ({ role: m.role, content: m.content }));
      
      // Use the unified service with current config
      const { text, command, mockData } = await llmService.generateResponse(
        userMsg.content, 
        history, 
        language, 
        currentLLMConfig
      );

      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.ASSISTANT,
        content: text,
        command: command,
        mockData: mockData,
        timestamp: Date.now()
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (error) {
      const errorMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: MessageRole.ASSISTANT,
        content: t('errorGeneric') + ` (${currentLLMConfig.provider})`,
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200 font-sans transition-colors duration-300">
      <SettingsModal />
      
      {/* Header */}
      <header className="flex-none bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 px-6 py-4 flex items-center justify-between sticky top-0 z-10 transition-colors">
        <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white shadow-md">
                <Search size={18} strokeWidth={3} />
            </div>
            <div>
                <h1 className="text-lg font-bold text-gray-900 dark:text-white tracking-tight">{t('appTitle')}</h1>
                <p className="text-xs text-gray-500 dark:text-gray-400 font-mono hidden sm:block">{t('appSubtitle')}</p>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
            <button 
                onClick={() => setSettingsOpen(true)}
                className="p-2 rounded-lg text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex items-center gap-2"
                title={t('settings')}
            >
                <Settings size={20} />
            </button>

            <div className="hidden sm:flex items-center gap-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-100 dark:bg-gray-900 px-3 py-1.5 rounded-full border border-gray-200 dark:border-gray-700">
                <div className={`w-2 h-2 rounded-full animate-pulse ${currentLLMConfig.apiKey ? 'bg-green-500' : 'bg-orange-500'}`}></div>
                {currentLLMConfig.apiKey ? t('statusOnline') : 'No Key'}
            </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-6 scroll-smooth custom-scrollbar">
        <div className="max-w-3xl mx-auto">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-6 opacity-60">
                <div className="p-6 bg-white dark:bg-gray-800 rounded-full shadow-lg dark:shadow-none mb-4">
                  <Sparkles size={48} className="text-indigo-500 dark:text-indigo-400" />
                </div>
                <div className="space-y-3 px-4">
                    <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-200">{t('welcomeTitle')}</h2>
                    <p className="text-base text-gray-500 dark:text-gray-400 max-w-lg mx-auto">
                        {t('welcomeSubtitle')}
                    </p>
                </div>
            </div>
          ) : (
            <>
                {messages.map((msg) => (
                    <ChatMessageItem key={msg.id} message={msg} />
                ))}
                {loading && (
                    <div className="flex justify-start mb-6">
                        <div className="flex gap-3 max-w-[80%]">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-600 flex items-center justify-center border border-indigo-200 dark:border-indigo-400">
                                <Bot size={16} className="text-indigo-600 dark:text-white" />
                            </div>
                            <div className="px-4 py-3 rounded-2xl rounded-tl-sm bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center gap-2 shadow-sm">
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                            </div>
                        </div>
                    </div>
                )}
            </>
          )}
          <div ref={messagesEndRef} />
        </div>
      </main>

      {/* Input Area */}
      <footer className="flex-none p-4 md:p-6 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 transition-colors">
        <div className="max-w-3xl mx-auto relative">
          <form onSubmit={handleSend} className="relative group">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('inputPlaceholder')}
              className="w-full bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 border border-gray-200 dark:border-gray-700 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 transition-all shadow-sm dark:shadow-lg"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-md"
            >
              <Send size={18} />
            </button>
          </form>
          <div className="text-center mt-3 flex justify-center gap-2">
             <p className="text-[10px] text-gray-400 dark:text-gray-600">
                {t('disclaimer')}
             </p>
             <span className="text-[10px] text-gray-300 dark:text-gray-700">•</span>
             <p className="text-[10px] text-blue-500 dark:text-blue-400 font-medium">
                {currentLLMConfig.provider === 'gemini' ? 'Gemini' : currentLLMConfig.provider === 'deepseek' ? 'DeepSeek' : 'OpenRouter'}
             </p>
          </div>
        </div>
      </footer>
    </div>
  );
}