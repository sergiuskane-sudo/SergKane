import React, { useCallback, useRef, useEffect, useState } from 'react';

interface MaskingEditorProps {
  onImageUpload: (files: FileList) => Promise<void>;
  originalImages: { base64: string, mimeType: string }[];
  onMaskUpdate: (maskDataUrl: string | null) => void;
  brushSize: number;
  setBrushSize: (size: number) => void;
  onImageRemove: (index: number) => void;
}

// Icon components
const UploadIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const ClearIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
        <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clipRule="evenodd" />
    </svg>
);

const UndoIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path fillRule="evenodd" d="M9.53 2.47a.75.75 0 0 1 0 1.06L4.81 8.25H15a6.75 6.75 0 0 1 0 13.5h-3a.75.75 0 0 1 0-1.5h3a5.25 5.25 0 1 0 0-10.5H4.81l4.72 4.72a.75.75 0 1 1-1.06 1.06l-6-6a.75.75 0 0 1 0-1.06l6-6a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
  </svg>
);

const RedoIcon: React.FC = () => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
    <path fillRule="evenodd" d="M14.47 2.47a.75.75 0 0 1 1.06 0l6 6a.75.75 0 0 1 0 1.06l-6 6a.75.75 0 1 1-1.06-1.06L19.19 8.25H9a6.75 6.75 0 0 0 0 13.5h3a.75.75 0 0 1 0 1.5H9a5.25 5.25 0 1 1 0-10.5h10.19l-4.72-4.72a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
  </svg>
);

const DeleteIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className || "w-5 h-5"}>
        <path d="M6.28 5.22a.75.75 0 0 0-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 1 0 1.06 1.06L10 11.06l3.72 3.72a.75.75 0 1 0 1.06-1.06L11.06 10l3.72-3.72a.75.75 0 0 0-1.06-1.06L10 8.94 6.28 5.22Z" />
    </svg>
);


export const MaskingEditor: React.FC<MaskingEditorProps> = ({ onImageUpload, originalImages, onMaskUpdate, brushSize, setBrushSize, onImageRemove }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageCanvasRef = useRef<HTMLCanvasElement>(null);
  const maskCanvasRef = useRef<HTMLCanvasElement>(null);
  
  const [isDrawing, setIsDrawing] = useState(false);
  const lastPosition = useRef<{ x: number, y: number } | null>(null);
  
  // Undo/Redo state
  const [maskHistory, setMaskHistory] = useState<(string | null)[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < maskHistory.length - 1;

  const imagePreviewUrl = originalImages.length === 1 ? `data:${originalImages[0].mimeType};base64,${originalImages[0].base64}` : null;

  // Function to redraw the mask canvas from a data URL
  const redrawMask = useCallback((dataUrl: string | null) => {
    const canvas = maskCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (dataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
      };
      img.src = dataUrl;
    }
  }, []);

  const clearMask = useCallback(() => {
    const canvas = maskCanvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const initialHistory = [null];
        setMaskHistory(initialHistory);
        setHistoryIndex(0);
        onMaskUpdate(null);
      }
    }
  }, [onMaskUpdate]);

  useEffect(() => {
    const imageCanvas = imageCanvasRef.current;
    const maskCanvas = maskCanvasRef.current;
    if (!imageCanvas || !maskCanvas) return;

    const imageCtx = imageCanvas.getContext('2d');
    if (!imageCtx) return;

    if (imagePreviewUrl) {
      const img = new Image();
      img.onload = () => {
        const parent = imageCanvas.parentElement;
        if(parent){
          const { width, height } = parent.getBoundingClientRect();
          const aspectRatio = img.width / img.height;
          let newWidth = width;
          let newHeight = width / aspectRatio;
          if (newHeight > height) {
              newHeight = height;
              newWidth = height * aspectRatio;
          }
          imageCanvas.width = newWidth;
          imageCanvas.height = newHeight;
          maskCanvas.width = newWidth;
          maskCanvas.height = newHeight;
          imageCtx.drawImage(img, 0, 0, newWidth, newHeight);
          clearMask();
        }
      };
      img.src = imagePreviewUrl;
    } else {
        imageCtx.clearRect(0, 0, imageCanvas.width, imageCanvas.height);
        clearMask();
    }
  }, [imagePreviewUrl, clearMask]);
  
  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    const target = event.target;
    if (files && files.length > 0) {
      await onImageUpload(files);
    }
    // Reset the input value to allow re-uploading the same file
    if (target) {
      target.value = '';
    }
  };
  
  const getCoordinates = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = maskCanvasRef.current;
    if (!canvas) return null;
    
    const rect = canvas.getBoundingClientRect();
    
    const isTouchEvent = 'touches' in e.nativeEvent;
    
    if (isTouchEvent && e.nativeEvent.touches.length === 0) {
      return null;
    }

    const clientX = isTouchEvent ? e.nativeEvent.touches[0].clientX : (e as React.MouseEvent).nativeEvent.clientX;
    const clientY = isTouchEvent ? e.nativeEvent.touches[0].clientY : (e as React.MouseEvent).nativeEvent.clientY;

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    return { 
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY
    };
  };

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const coords = getCoordinates(e);
    if(coords){
        setIsDrawing(true);
        lastPosition.current = coords;
    }
  }, []);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCoordinates(e);
    if(coords && lastPosition.current) {
        const canvas = maskCanvasRef.current;
        const ctx = canvas?.getContext('2d');
        if(ctx){
            ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
            ctx.fillStyle = 'rgba(255, 255, 255, 1)';
            ctx.lineWidth = brushSize;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';

            ctx.beginPath();
            ctx.moveTo(lastPosition.current.x, lastPosition.current.y);
            ctx.lineTo(coords.x, coords.y);
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(coords.x, coords.y, brushSize / 2, 0, Math.PI * 2);
            ctx.fill();
            
            lastPosition.current = coords;
        }
    }
  }, [isDrawing, brushSize]);

  const stopDrawing = useCallback(() => {
    if (!isDrawing) return;
    setIsDrawing(false);
    lastPosition.current = null;
    const canvas = maskCanvasRef.current;
    if(canvas){
        const newMaskData = canvas.toDataURL('image/png');
        onMaskUpdate(newMaskData);
        // Update history
        const newHistory = maskHistory.slice(0, historyIndex + 1);
        newHistory.push(newMaskData);
        setMaskHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    }
  }, [onMaskUpdate, maskHistory, historyIndex, isDrawing]);

  const handleUndo = useCallback(() => {
    if (canUndo) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const maskData = maskHistory[newIndex];
      redrawMask(maskData);
      onMaskUpdate(maskData);
    }
  }, [canUndo, historyIndex, maskHistory, onMaskUpdate, redrawMask]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const maskData = maskHistory[newIndex];
      redrawMask(maskData);
      onMaskUpdate(maskData);
    }
  }, [canRedo, historyIndex, maskHistory, onMaskUpdate, redrawMask]);

  const handleDragOver = (e: React.DragEvent) => e.preventDefault();
  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if(files && files.length > 0) {
      await onImageUpload(files);
    }
  };

  const ActionButton: React.FC<{onClick: () => void, disabled?: boolean, children: React.ReactNode, title: string}> = ({onClick, disabled = false, children, title}) => (
    <button 
      onClick={onClick}
      disabled={disabled}
      title={title}
      className="bg-slate-600 text-white p-2 rounded-md hover:bg-slate-500 disabled:bg-slate-700 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors duration-200"
    >
      {children}
    </button>
  );

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg flex flex-col gap-4">
      <h2 className="text-xl font-semibold text-slate-200">1. Загрузите изображение(я)</h2>
      <div 
        className="relative border-2 border-dashed border-slate-600 rounded-lg h-80 w-full flex flex-col justify-center items-center text-center hover:border-sky-500 transition-colors duration-300 bg-slate-900/50"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <input type="file" id="file-upload" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/png, image/jpeg, image/webp" multiple />
        
        {originalImages.length > 1 && (
             <div className="w-full h-full p-2 flex flex-col">
                <div className="flex-grow overflow-y-auto pr-2">
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                        {originalImages.map((img, i) => (
                            <div key={i} className="relative group w-full h-20">
                                <img src={`data:${img.mimeType};base64,${img.base64}`} alt={`Upload preview ${i+1}`} className="w-full h-full object-cover rounded-md" />
                                <button
                                    onClick={(e) => { e.stopPropagation(); onImageRemove(i); }}
                                    title={`Удалить изображение ${i + 1}`}
                                    aria-label={`Удалить изображение ${i + 1}`}
                                    className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity"
                                >
                                    <DeleteIcon className="w-4 h-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="flex-shrink-0 pt-2 text-center">
                    <p className="text-sm text-slate-400 mb-2">{originalImages.length} изображений загружено.</p>
                    <label htmlFor="file-upload" className="text-sm bg-sky-600 text-white font-semibold py-1 px-3 rounded-md hover:bg-sky-500 transition-colors cursor-pointer">Загрузить другие</label>
                </div>
            </div>
        )}

        {originalImages.length === 1 && imagePreviewUrl && (
          <>
            <button
                onClick={(e) => { e.stopPropagation(); onImageRemove(0); }}
                title="Удалить изображение"
                aria-label="Удалить изображение"
                className="absolute top-2 right-2 z-20 bg-slate-900/70 text-white rounded-full p-1 hover:bg-slate-700 transition-colors"
            >
                <DeleteIcon className="w-5 h-5" />
            </button>
            <div className="absolute top-0 left-0 w-full h-full flex justify-center items-center p-1">
              <canvas ref={imageCanvasRef} className="max-w-full max-h-full" />
              <canvas 
                ref={maskCanvasRef}
                className="absolute top-0 left-0 w-full h-full opacity-70 cursor-crosshair"
                style={{touchAction: 'none'}}
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
              />
            </div>
          </>
        )}

        {originalImages.length === 0 && (
          <label htmlFor="file-upload" className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer">
            <UploadIcon />
            <p className="mt-2 text-slate-400"><span className="font-semibold text-sky-400">Нажмите для загрузки</span> или перетащите файлы</p>
            <p className="text-xs text-slate-500 mt-1">PNG, JPG, или WEBP (можно несколько)</p>
          </label>
        )}
      </div>
      
      {originalImages.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-4 items-center">
            {originalImages.length > 1 && (
                <p className="text-sm text-slate-400 text-center flex-grow">Выделение области недоступно для нескольких изображений. Промпт будет применен ко всем изображениям.</p>
            )}
            {originalImages.length === 1 && (
                <>
                <div className="flex-1 w-full">
                    <label htmlFor="brushSize" className="text-sm font-medium text-slate-400 block mb-1">Размер кисти ({brushSize}px)</label>
                    <input
                        id="brushSize"
                        type="range"
                        min="5"
                        max="80"
                        value={brushSize}
                        onChange={(e) => setBrushSize(Number(e.target.value))}
                        className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                    />
                </div>
                <div className="flex-shrink-0 flex items-center gap-2 self-end">
                    <ActionButton onClick={handleUndo} disabled={!canUndo} title="Отменить">
                        <UndoIcon />
                    </ActionButton>
                    <ActionButton onClick={handleRedo} disabled={!canRedo} title="Повторить">
                        <RedoIcon />
                    </ActionButton>
                    <ActionButton onClick={clearMask} title="Очистить маску">
                        <ClearIcon />
                    </ActionButton>
                </div>
                </>
            )}
        </div>
      )}
    </div>
  );
};