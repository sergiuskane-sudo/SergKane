import React, { useCallback } from 'react';

interface ResultDisplayProps {
  originalImages: string[];
  editedImages: string[];
  isLoading: boolean;
  onRefine: (index: number) => void;
  onFullscreen: (index: number) => void;
}

const ErrorIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className || "w-10 h-10 text-red-400"}>
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
    </svg>
);


const ImagePlaceholder: React.FC<{ title: string, showLoader?: boolean, showError?: boolean }> = ({ title, showLoader = false, showError = false }) => (
  <div className="w-full aspect-square bg-slate-800/50 border-2 border-dashed border-slate-700 rounded-xl flex flex-col justify-center items-center p-4">
    {showLoader ? (
      <div className="flex flex-col items-center gap-4">
        <svg className="animate-spin h-10 w-10 text-sky-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="text-slate-400 font-medium">Генерируем...</p>
      </div>
    ) : showError ? (
        <div className="flex flex-col items-center gap-2 text-center">
            <ErrorIcon />
            <p className="text-red-400 font-semibold">Ошибка</p>
            <p className="text-xs text-slate-500">Не удалось создать это изображение.</p>
        </div>
    ) : (
      <div className="text-center">
        <h3 className="text-lg font-semibold text-slate-400">{title}</h3>
        <p className="text-sm text-slate-500">
          {title.startsWith('Оригинал') ? 'Загрузите изображение, чтобы начать' : 'Ваш результат появится здесь'}
        </p>
      </div>
    )}
  </div>
);

const PencilIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path d="M21.731 2.269a2.625 2.625 0 0 0-3.712 0l-1.157 1.157 3.712 3.712 1.157-1.157a2.625 2.625 0 0 0 0-3.712ZM19.513 8.199l-3.712-3.712-8.4 8.4a5.25 5.25 0 0 0-1.32 2.214l-.8 2.685a.75.75 0 0 0 .933.933l2.685-.8a5.25 5.25 0 0 0 2.214-1.32l8.4-8.4Z" />
        <path d="M5.25 5.25a3 3 0 0 0-3 3v10.5a3 3 0 0 0 3 3h10.5a3 3 0 0 0 3-3V13.5a.75.75 0 0 0-1.5 0v5.25a1.5 1.5 0 0 1-1.5 1.5H5.25a1.5 1.5 0 0 1-1.5-1.5V8.25a1.5 1.5 0 0 1 1.5-1.5h5.25a.75.75 0 0 0 0-1.5H5.25Z" />
    </svg>
);

const DownloadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M12 2.25a.75.75 0 0 1 .75.75v11.69l3.22-3.22a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 1 1 1.06-1.06l3.22 3.22V3a.75.75 0 0 1 .75-.75Zm-9 13.5a.75.75 0 0 1 .75.75v2.25a1.5 1.5 0 0 0 1.5 1.5h13.5a1.5 1.5 0 0 0 1.5-1.5V16.5a.75.75 0 0 1 1.5 0v2.25a3 3 0 0 1-3 3H5.25a3 3 0 0 1-3-3V16.5a.75.75 0 0 1 .75-.75Z" clipRule="evenodd" />
    </svg>
);

const ExpandIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path fillRule="evenodd" d="M15 3.75a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0V5.56l-3.47 3.47a.75.75 0 0 1-1.06-1.06L13.19 4.5H9.75a.75.75 0 0 1 0-1.5h5.25Zm-.75 15a.75.75 0 0 1 0 1.5H9a.75.75 0 0 1-.75-.75V15a.75.75 0 0 1 1.5 0v3.44l3.47-3.47a.75.75 0 0 1 1.06 1.06L10.81 19.5h3.44Z" clipRule="evenodd" />
  </svg>
);


const ImageCard: React.FC<{ title: string; imageUrl: string | null; isLoading?: boolean; isError?: boolean; onRefine?: () => void; onFullscreen?: () => void; }> = ({ title, imageUrl, isLoading = false, isError = false, onRefine, onFullscreen }) => {
  
  const handleDownload = useCallback(() => {
    if (!imageUrl) return;
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `отредактированное-изображение-${title.split(' ').pop()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [imageUrl, title]);

  const showActions = title.startsWith('Результат') && imageUrl && !isLoading && !isError;

  return (
    <div className="flex-1 min-w-0">
      <h3 className="text-lg font-semibold text-slate-300 mb-3 text-center">{title}</h3>
      <div className="w-full aspect-square rounded-xl overflow-hidden bg-slate-800 shadow-lg">
          {imageUrl ? (
            <img src={imageUrl} alt={title} className="w-full h-full object-contain" />
          ) : (
            <ImagePlaceholder title={title} showLoader={isLoading} showError={isError} />
          )}
      </div>
      {showActions && (
        <div className="mt-4 flex flex-col sm:flex-row justify-center items-center gap-3">
          {onRefine && (
            <button
              onClick={onRefine}
              className="flex items-center justify-center gap-2 w-full sm:w-auto bg-sky-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-sky-500 transition-all duration-300 transform active:scale-95 shadow-lg shadow-sky-600/20"
            >
              <PencilIcon />
              <span>Улучшить</span>
            </button>
          )}
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 w-full sm:w-auto bg-slate-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-slate-500 transition-all duration-300 transform active:scale-95 shadow-lg shadow-slate-600/20"
          >
            <DownloadIcon />
            <span>Скачать</span>
          </button>
          {onFullscreen && (
            <button
              onClick={onFullscreen}
              className="flex items-center justify-center gap-2 w-full sm:w-auto bg-slate-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-slate-500 transition-all duration-300 transform active:scale-95 shadow-lg shadow-slate-600/20"
            >
              <ExpandIcon />
            </button>
          )}
        </div>
      )}
    </div>
  );
};


export const ResultDisplay: React.FC<ResultDisplayProps> = ({ originalImages, editedImages, isLoading, onRefine, onFullscreen }) => {
  
  const isMultiMode = originalImages.length > 1;

  if (originalImages.length === 0 && !isLoading) {
      return (
         <div className="bg-slate-800 p-4 sm:p-6 rounded-xl shadow-lg">
            <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
                <ImageCard title="Оригинал" imageUrl={null} />
                <ImageCard title="Результат" imageUrl={null} isLoading={isLoading} />
            </div>
        </div>
      )
  }

  return (
    <div className="bg-slate-800 p-4 sm:p-6 rounded-xl shadow-lg">
      {isMultiMode ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {originalImages.map((originalUrl, index) => {
             const editedUrl = editedImages[index];
             const isItemLoading = editedUrl === 'loading';
             const isItemError = editedUrl === 'error';
             const finalEditedUrl = isItemLoading || isItemError ? null : editedUrl;

             return (
                <div key={index} className="bg-slate-900/50 p-3 rounded-lg flex flex-col sm:flex-row gap-3">
                    <ImageCard title={`Оригинал ${index + 1}`} imageUrl={originalUrl} />
                    <ImageCard 
                        title={`Результат ${index + 1}`} 
                        imageUrl={finalEditedUrl}
                        isLoading={isItemLoading}
                        isError={isItemError}
                        onRefine={() => onRefine(index)} 
                        onFullscreen={() => onFullscreen(index)}
                    />
                </div>
            )
          })}
        </div>
      ) : (
        <div className="flex flex-col sm:flex-row gap-4 sm:gap-6">
          <ImageCard title="Оригинал" imageUrl={originalImages[0] ?? null} />
          <ImageCard 
            title="Результат" 
            imageUrl={editedImages[0] === 'loading' || editedImages[0] === 'error' ? null : editedImages[0]} 
            isLoading={isLoading || editedImages[0] === 'loading'}
            isError={editedImages[0] === 'error'}
            onRefine={() => onRefine(0)} 
            onFullscreen={() => onFullscreen(0)}
          />
        </div>
      )}
    </div>
  );
};