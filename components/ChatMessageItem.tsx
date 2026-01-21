import React from 'react';
import { User, Bot } from 'lucide-react';
import { ChatMessage, MessageRole } from '../types';
import { TerminalBlock } from './TerminalBlock';
import { FileVisualizer } from './FileVisualizer';

interface ChatMessageItemProps {
  message: ChatMessage;
}

export const ChatMessageItem: React.FC<ChatMessageItemProps> = ({ message }) => {
  const isUser = message.role === MessageRole.USER;

  return (
    <div className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'} mb-6`}>
      <div className={`flex max-w-[90%] md:max-w-[80%] ${isUser ? 'flex-row-reverse' : 'flex-row'} gap-3`}>
        
        {/* Avatar */}
        <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center border shadow-sm ${
          isUser 
            ? 'bg-accent-600 border-accent-500' 
            : 'bg-indigo-100 dark:bg-indigo-600 border-indigo-200 dark:border-indigo-400'
        }`}>
          {isUser ? (
            <User size={16} className="text-white" />
          ) : (
            <Bot size={16} className="text-indigo-600 dark:text-white" />
          )}
        </div>

        {/* Content Bubble */}
        <div className={`flex-1 min-w-0 flex flex-col`}>
          <div className={`px-4 py-3 rounded-2xl shadow-sm ${
            isUser 
              ? 'bg-accent-600/10 dark:bg-accent-600/20 border border-accent-600/20 dark:border-accent-600/30 text-gray-900 dark:text-gray-100 rounded-tr-sm' 
              : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 rounded-tl-sm'
          }`}>
            <div className="whitespace-pre-wrap text-sm leading-relaxed">
                {message.content}
            </div>
            
            {/* If there is a command found in the message */}
            {!isUser && message.command && (
                <TerminalBlock command={message.command} />
            )}

            {/* If there is simulated data */}
            {!isUser && message.mockData && (
                <FileVisualizer data={message.mockData} />
            )}
          </div>
          
          <span className="text-[10px] text-gray-400 dark:text-gray-500 mt-1 px-1">
            {new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </span>
        </div>
      </div>
    </div>
  );
};