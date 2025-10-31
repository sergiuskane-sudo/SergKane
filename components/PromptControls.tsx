import React from 'react';

const MagicWandIcon: React.FC<{className?: string}> = ({className}) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24" 
        fill="currentColor" 
        className={className || "w-5 h-5"}
    >
        <path fillRule="evenodd" d="M9.528 1.718a.75.75 0 0 1 .162.819A8.97 8.97 0 0 0 9 6a9 9 0 0 0 9 9 8.97 8.97 0 0 0 3.463-.69a.75.75 0 0 1 .981.981l-1.47 1.47a.75.75 0 0 1-1.06 0l-1.47-1.47a.75.75 0 0 1 0-1.06l1.47-1.47a.75.75 0 0 1 1.06 0l.024.024a8.97 8.97 0 0 0-3.463.69 7.5 7.5 0 0 1-7.5-7.5 8.97 8.97 0 0 0-.69-3.463l.024.024a.75.75 0 0 1 1.06 0l1.47 1.47a.75.75 0 0 1 0 1.06l-1.47 1.47a.75.75 0 0 1-1.06 0l-1.47-1.47a.75.75 0 0 1 .819-.162Z" clipRule="evenodd" />
    </svg>
);

const SparklesIcon: React.FC<{className?: string}> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
    <path fillRule="evenodd" d="M10.868 2.884c-.321-.772-1.415-.772-1.736 0l-1.83 4.401-4.753.39-3.423 3.11a.75.75 0 0 0 .44 1.282l5.022.966 2.07 4.918c.364.866 1.64.866 2.004 0l2.07-4.918 5.022-.966a.75.75 0 0 0 .44-1.282l-3.423-3.11-4.753-.39-1.83-4.401Z" clipRule="evenodd" />
  </svg>
);


interface PromptControlsProps {
  prompt: string;
  setPrompt: (prompt: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  hasImage: boolean;
  quality: 'standard' | 'hd';
  setQuality: (quality: 'standard' | 'hd') => void;
  suggestedPrompt: string;
  isSuggesting: boolean;
}

export const PromptControls: React.FC<PromptControlsProps> = ({
  prompt,
  setPrompt,
  onSubmit,
  isLoading,
  hasImage,
  quality,
  setQuality,
  suggestedPrompt,
  isSuggesting
}) => {
  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-slate-200">2. Опишите ваше изменение</h2>
      <textarea
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        placeholder="например, 'Добавь деревянный кофейный столик в центре' или 'Измени цвет стен на светло-голубой'."
        className="w-full h-28 p-3 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 transition-all duration-300 resize-none"
        disabled={!hasImage}
      />

      {(isSuggesting || suggestedPrompt) && (
        <div className="h-10">
           {isSuggesting && (
             <div className="flex items-center justify-center gap-2 w-full h-full text-sm bg-slate-900/50 text-slate-400 border border-slate-700 rounded-lg">
                <svg className="animate-spin h-4 w-4 text-slate-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Анализ изображения...
             </div>
           )}
           {!isSuggesting && suggestedPrompt && (
            <button 
              onClick={() => setPrompt(suggestedPrompt)}
              className="flex items-center justify-start text-left gap-2 w-full h-full text-sm bg-slate-900/80 text-sky-300 border border-sky-900 hover:border-sky-700 hover:bg-slate-900 p-2 rounded-lg transition-colors duration-200"
              title="Использовать эту подсказку"
            >
              <SparklesIcon className="w-4 h-4 flex-shrink-0 text-sky-400" />
              <span className="truncate">{suggestedPrompt}</span>
            </button>
           )}
        </div>
      )}

      <div>
        <label className="text-sm font-medium text-slate-400 block mb-2">Качество</label>
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-900 rounded-lg">
          <button
            onClick={() => setQuality('standard')}
            disabled={!hasImage}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 disabled:opacity-50 ${quality === 'standard' ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}
          >
            Стандартное
          </button>
          <button
            onClick={() => setQuality('hd')}
            disabled={!hasImage}
            className={`px-4 py-2 text-sm font-semibold rounded-md transition-colors duration-200 disabled:opacity-50 ${quality === 'hd' ? 'bg-indigo-600 text-white' : 'bg-transparent text-slate-300 hover:bg-slate-700'}`}
          >
            Высокое
          </button>
        </div>
      </div>

      <button
        onClick={onSubmit}
        disabled={isLoading || !hasImage || !prompt.trim()}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-500 disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform active:scale-95 shadow-lg shadow-indigo-600/20"
      >
        <MagicWandIcon />
        <span>{isLoading ? 'Генерация...' : 'Сгенерировать'}</span>
      </button>
    </div>
  );
};