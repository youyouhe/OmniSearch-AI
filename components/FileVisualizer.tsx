import React, { useState } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { MockFileItem } from '../types';
import { FileText, Folder, HardDrive, List, BarChart2 } from 'lucide-react';
import { useSettings } from '../contexts/SettingsContext';

interface FileVisualizerProps {
  data: MockFileItem[];
}

type ViewMode = 'table' | 'chart';

export const FileVisualizer: React.FC<FileVisualizerProps> = ({ data }) => {
  const { t, theme } = useSettings();
  const [viewMode, setViewMode] = useState<ViewMode>('table');

  if (!data || data.length === 0) return null;

  const formatBytes = (bytes: number, decimals = 2) => {
    if (!+bytes) return `0 ${t('bytes')}`;
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = [t('bytes'), t('kb'), t('mb'), t('gb'), t('tb')];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
  };

  // Colors for the chart
  const COLORS = ['#2f81f7', '#238636', '#a371f7', '#f1e05a', '#f78166'];
  const isDark = theme === 'dark';

  return (
    <div className="mt-4 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-hidden shadow-sm">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-3 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 flex items-center gap-2">
          <HardDrive size={16} />
          {t('simulatedResults')} <span className="text-gray-400 font-normal">({data.length} {t('files')})</span>
        </h3>
        
        <div className="flex bg-gray-200 dark:bg-gray-900 rounded-lg p-0.5">
          <button
            onClick={() => setViewMode('table')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              viewMode === 'table' 
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <List size={14} />
            {t('viewTable')}
          </button>
          <button
            onClick={() => setViewMode('chart')}
            className={`flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
              viewMode === 'chart' 
                ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-white shadow-sm' 
                : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300'
            }`}
          >
            <BarChart2 size={14} />
            {t('viewChart')}
          </button>
        </div>
      </div>

      <div className="p-0">
        {viewMode === 'table' ? (
          // File Manager List View
          <div className="overflow-x-auto max-h-[300px] overflow-y-auto custom-scrollbar">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="sticky top-0 bg-gray-50 dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 z-10">
                <tr>
                  <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400">{t('colName')}</th>
                  <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400">{t('colPath')}</th>
                  <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-right">{t('colSize')}</th>
                  <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 w-24">{t('colType')}</th>
                  <th className="px-4 py-2 font-medium text-gray-500 dark:text-gray-400 text-right w-32">{t('colDate')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {data.map((file, idx) => (
                  <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                    <td className="px-4 py-2 font-medium text-gray-700 dark:text-gray-200 flex items-center gap-2">
                      {file.type === 'Folder' 
                        ? <Folder size={14} className="text-yellow-500 fill-yellow-500/20" /> 
                        : <FileText size={14} className="text-blue-500" />
                      }
                      <span className="truncate max-w-[150px]" title={file.name}>{file.name}</span>
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                      <div className="truncate max-w-[200px]" title={file.path}>{file.path}</div>
                    </td>
                    <td className="px-4 py-2 text-gray-600 dark:text-gray-300 text-right font-mono">
                      {formatBytes(file.size)}
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400">
                      <span className="px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-700 text-[10px] border border-gray-200 dark:border-gray-600">
                        {file.type}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-500 dark:text-gray-400 text-right whitespace-nowrap">
                      {file.date.split(' ')[0]}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          // Chart View
          <div className="h-[300px] w-full p-4 bg-white dark:bg-gray-800">
             <ResponsiveContainer width="100%" height="100%">
            <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
                <CartesianGrid strokeDasharray="3 3" stroke={isDark ? "#30363d" : "#e5e7eb"} horizontal={false} />
                <XAxis 
                    type="number" 
                    stroke={isDark ? "#8b949e" : "#6b7280"} 
                    fontSize={10} 
                    tickFormatter={(val) => formatBytes(val, 0)} 
                />
                <YAxis 
                    type="category" 
                    dataKey="name" 
                    stroke={isDark ? "#8b949e" : "#6b7280"} 
                    fontSize={10} 
                    width={100} 
                    tickFormatter={(val) => val.length > 15 ? val.substring(0, 15) + '...' : val}
                />
                <Tooltip 
                    contentStyle={{ 
                        backgroundColor: isDark ? '#161b22' : '#ffffff', 
                        borderColor: isDark ? '#30363d' : '#e5e7eb', 
                        color: isDark ? '#e6edf3' : '#1f2937' 
                    }}
                    itemStyle={{ color: isDark ? '#e6edf3' : '#1f2937' }}
                    formatter={(value: number) => [formatBytes(value), t('size')]}
                />
                <Bar dataKey="size" radius={[0, 4, 4, 0]}>
                    {data.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                </Bar>
            </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};