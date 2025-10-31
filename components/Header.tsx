import React from 'react';

interface HeaderProps {
  onNewProject: () => void;
}

const PlusIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25ZM12.75 9a.75.75 0 0 0-1.5 0v2.25H9a.75.75 0 0 0 0 1.5h2.25V15a.75.75 0 0 0 1.5 0v-2.25H15a.75.75 0 0 0 0-1.5h-2.25V9Z" clipRule="evenodd" />
    </svg>
);


export const Header: React.FC<HeaderProps> = ({ onNewProject }) => {
  return (
    <header className="bg-slate-900/60 backdrop-blur-sm border-b border-slate-700/50 sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
        <div className="text-left">
          <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-indigo-500">
            QuickDis
          </h1>
          <p className="mt-1 text-sm text-slate-400 hidden sm:block">
            Редактируйте изображения с помощью простой текстовой подсказки.
          </p>
        </div>
        <button
          onClick={onNewProject}
          className="flex items-center justify-center gap-2 bg-slate-700 text-slate-200 font-semibold py-2 px-4 rounded-lg hover:bg-slate-600 transition-all duration-300 transform active:scale-95 shadow-lg shadow-slate-900/20"
        >
          <PlusIcon />
          <span className="hidden sm:inline">Новый проект</span>
        </button>
      </div>
    </header>
  );
};