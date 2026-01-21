import React, { useState } from 'react';
import { Copy, Check, Terminal } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface TerminalBlockProps {
  command: string;
}

export const TerminalBlock: React.FC<TerminalBlockProps> = ({ command }) => {
  const [copied, setCopied] = useState(false);
  const { t } = useSettings();

  const handleCopy = () => {
    navigator.clipboard.writeText(command);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-4 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 shadow-md dark:shadow-xl">
      <div className="flex items-center justify-between px-4 py-2 bg-gray-100 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-xs font-mono">
          <Terminal size={14} />
          <span>{t('powerShellEs')}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
        >
          {copied ? <Check size={14} className="text-green-600 dark:text-green-500" /> : <Copy size={14} />}
          {copied ? t('copied') : t('copy')}
        </button>
      </div>
      <div className="p-4 overflow-x-auto bg-gray-50 dark:bg-gray-900">
        <pre className="font-mono text-sm text-green-700 dark:text-green-400 whitespace-pre-wrap break-all">
          <span className="text-gray-400 dark:text-gray-500 select-none mr-2">PS &gt;</span>
          {command}
        </pre>
      </div>
    </div>
  );
};