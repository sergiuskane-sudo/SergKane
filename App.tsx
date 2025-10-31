import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { MaskingEditor } from './components/MaskingEditor';
import { PromptControls } from './components/PromptControls';
import { ResultDisplay } from './components/ResultDisplay';
import { FullscreenViewer } from './components/FullscreenViewer';
import { editImageWithPrompt, generatePromptSuggestion } from './services/geminiService';
import { fileToBase64 } from './utils/imageUtils';

interface OriginalImage {
  base64: string;
  mimeType: string;
}

export default function App() {
  const [originalImages, setOriginalImages] = useState<OriginalImage[]>([]);
  const [editedImages, setEditedImages] = useState<(string)[]>([]);
  const [maskImage, setMaskImage] = useState<OriginalImage | null>(null);
  const [brushSize, setBrushSize] = useState<number>(40);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [quality, setQuality] = useState<'standard' | 'hd'>('standard');
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  const [suggestedPrompt, setSuggestedPrompt] = useState<string>('');
  const [isSuggesting, setIsSuggesting] = useState<boolean>(false);

  const handleImageUpload = useCallback(async (files: FileList) => {
    setIsLoading(true);
    setError(null);
    setEditedImages([]);
    setMaskImage(null);
    setSuggestedPrompt('');
    try {
      const imagePromises = Array.from(files).map(file => fileToBase64(file));
      const newImages = await Promise.all(imagePromises);
      
      setOriginalImages(prev => {
        const updated = [...prev, ...newImages];
        // Only generate a suggestion if we've just uploaded a single image.
        if (updated.length === 1 && newImages.length === 1) {
          setIsSuggesting(true);
          generatePromptSuggestion(newImages[0].base64, newImages[0].mimeType)
            .then(setSuggestedPrompt)
            .catch(e => console.error("Ошибка при генерации подсказки:", e))
            .finally(() => setIsSuggesting(false));
        }
        return updated;
      });

    } catch (e) {
      setError('Не удалось загрузить одно или несколько изображений. Пожалуйста, попробуйте другие файлы.');
      setOriginalImages([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleRemoveImage = useCallback((indexToRemove: number) => {
    setOriginalImages(prev => {
      const updated = prev.filter((_, index) => index !== indexToRemove);
      if (updated.length === 0) {
        setEditedImages([]);
        setMaskImage(null);
        setPrompt('');
        setError(null);
        setSuggestedPrompt('');
      } else {
        setEditedImages(prevEdited => prevEdited.filter((_, index) => index !== indexToRemove));
      }
      if (prev.length === 1) {
        setMaskImage(null);
        setSuggestedPrompt('');
      }
      return updated;
    });
  }, []);
  
  const handleMaskUpdate = useCallback((maskDataUrl: string | null) => {
    if(!maskDataUrl){
      setMaskImage(null);
      return;
    }
    const parts = maskDataUrl.split(',');
    const metaPart = parts[0];
    const base64Part = parts[1];
    if (!metaPart || !base64Part) {
        return;
    }
    const mimeType = metaPart.substring(metaPart.indexOf(':') + 1, metaPart.indexOf(';'));
    setMaskImage({ base64: base64Part, mimeType });
  }, []);

  const handleSubmit = useCallback(async () => {
    if (originalImages.length === 0 || !prompt) {
      setError('Пожалуйста, загрузите изображение(я) и введите подсказку.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setSuggestedPrompt('');
    setEditedImages(new Array(originalImages.length).fill('loading'));

    const finalPrompt = quality === 'hd' 
      ? `${prompt}, 4k, фотореалистичный, ультра детализированный` 
      : prompt;

    const promises = originalImages.map((image, index) => {
      const maskForThisImage = originalImages.length === 1 ? maskImage?.base64 : undefined;
      return editImageWithPrompt(
        image.base64,
        image.mimeType,
        finalPrompt,
        maskForThisImage
      ).then(result => ({ status: 'fulfilled', value: `data:image/png;base64,${result}`, index }))
       .catch(reason => ({ status: 'rejected', reason, index }));
    });

    const results = await Promise.all(promises);
    
    const newEditedImages: string[] = [];
    let hasError = false;
    
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        newEditedImages[result.index] = result.value;
      } else {
        newEditedImages[result.index] = 'error';
        hasError = true;
        console.error(`Error processing image ${result.index}:`, result.reason);
      }
    });
    
    if (hasError) {
      setError('Не удалось обработать одно или несколько изображений. Посмотрите результаты ниже.');
    }

    setEditedImages(newEditedImages);
    setIsLoading(false);

  }, [originalImages, prompt, maskImage, quality]);
  
  const handleRefineImage = useCallback((index: number) => {
    const imageToRefine = editedImages[index];
    if (!imageToRefine || imageToRefine === 'loading' || imageToRefine === 'error') {
      setError('Нет отредактированного изображения для улучшения.');
      return;
    }

    const parts = imageToRefine.split(',');
    const metaPart = parts[0];
    const base64Part = parts[1];

    if (!metaPart || !base64Part) {
      setError('Не удалось улучшить изображение: неверные данные изображения.');
      return;
    }

    const mimeType = metaPart.substring(metaPart.indexOf(':') + 1, metaPart.indexOf(';'));

    if (!mimeType) {
      setError('Не удалось определить тип изображения для улучшения.');
      return;
    }
    
    const refinedImage = { base64: base64Part, mimeType };
    setOriginalImages([refinedImage]);
    setEditedImages([]);
    setMaskImage(null);
    setPrompt('');
    setError(null);
    setSuggestedPrompt('');
    setIsSuggesting(true);

    generatePromptSuggestion(refinedImage.base64, refinedImage.mimeType)
      .then(setSuggestedPrompt)
      .catch(e => console.error("Ошибка при генерации подсказки для улучшенного изображения:", e))
      .finally(() => setIsSuggesting(false));

  }, [editedImages]);

  const handleNewProject = useCallback(() => {
    setOriginalImages([]);
    setEditedImages([]);
    setMaskImage(null);
    setPrompt('');
    setIsLoading(false);
    setError(null);
    setBrushSize(40);
    setQuality('standard');
    setSuggestedPrompt('');
    setIsSuggesting(false);
  }, []);

  const handleFullscreen = useCallback((index: number) => {
    const image = editedImages[index];
    if (image && image !== 'loading' && image !== 'error') {
      setFullscreenImage(image);
    }
  }, [editedImages]);
  
  const handlePromptChange = useCallback((newPrompt: string) => {
    setPrompt(newPrompt);
    // Clear suggestion once user starts typing
    if (newPrompt.trim() !== '' && suggestedPrompt) {
      setSuggestedPrompt('');
    }
  }, [suggestedPrompt]);


  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans">
      <Header onNewProject={handleNewProject} />
      <main className="container mx-auto p-4 md:p-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Left Column: Controls */}
          <div className="lg:w-1/3 flex flex-col gap-6">
            <MaskingEditor
              onImageUpload={handleImageUpload}
              originalImages={originalImages}
              onMaskUpdate={handleMaskUpdate}
              brushSize={brushSize}
              setBrushSize={setBrushSize}
              onImageRemove={handleRemoveImage}
            />
            <PromptControls
              prompt={prompt}
              setPrompt={handlePromptChange}
              onSubmit={handleSubmit}
              isLoading={isLoading || originalImages.length === 0}
              hasImage={originalImages.length > 0}
              quality={quality}
              setQuality={setQuality}
              suggestedPrompt={suggestedPrompt}
              isSuggesting={isSuggesting}
            />
          </div>

          {/* Right Column: Results */}
          <div className="lg:w-2/3">
            {error && (
              <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg mb-6 text-center">
                <p>{error}</p>
              </div>
            )}
            <ResultDisplay
              originalImages={originalImages.map(img => `data:${img.mimeType};base64,${img.base64}`)}
              editedImages={editedImages}
              isLoading={isLoading}
              onRefine={handleRefineImage}
              onFullscreen={handleFullscreen}
            />
          </div>
        </div>
      </main>
      {fullscreenImage && (
        <FullscreenViewer
          imageUrl={fullscreenImage}
          onClose={() => setFullscreenImage(null)}
        />
      )}
    </div>
  );
}