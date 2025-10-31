import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function editImageWithPrompt(
  base64ImageData: string,
  mimeType: string,
  prompt: string,
  base64MaskData?: string
): Promise<string> {
  try {
    const parts: ({ inlineData: { data: string; mimeType: string; } } | { text: string })[] = [
      {
        inlineData: {
          data: base64ImageData,
          mimeType: mimeType,
        },
      },
    ];

    if (base64MaskData) {
      parts.push({
        inlineData: {
          data: base64MaskData,
          mimeType: 'image/png', // Masks are sent as PNG
        },
      });
    }

    parts.push({
      text: prompt,
    });

    const response: GenerateContentResponse = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: { parts },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    if (!response?.candidates?.length) {
      const blockReason = response?.promptFeedback?.blockReason;
      if (blockReason) {
        throw new Error(`Запрос был заблокирован по причине: ${blockReason}. Пожалуйста, измените вашу подсказку или изображение.`);
      }
      console.error("Unexpected API Response:", JSON.stringify(response, null, 2));
      throw new Error('Не удалось сгенерировать контент. Ответ был пустым или заблокирован фильтрами безопасности.');
    }
    
    const candidate = response.candidates[0];

    const imagePart = candidate?.content?.parts?.find(part => part.inlineData);

    if (imagePart?.inlineData) {
      return imagePart.inlineData.data;
    }
    
    throw new Error('В ответе API не найдено данных изображения.');
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error) {
        throw new Error(`Ошибка API: ${error.message}`);
    }
    throw new Error('Произошла непредвиденная ошибка при обмене данными с API.');
  }
}

export async function generatePromptSuggestion(
  base64ImageData: string,
  mimeType: string,
): Promise<string> {
  try {
    const userPrompt = "Проанализируй это изображение и предложи короткую, креативную подсказку для редактирования, которую мог бы использовать пользователь. Подсказка должна быть прямой инструкцией. Например: 'Добавь на стену картину в стиле абстракционизма' или 'Измени обивку дивана на вельветовую изумрудного цвета'. Предоставь только текст подсказки, без лишних объяснений или фраз вроде 'Вот подсказка:'.";

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: { 
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          { text: userPrompt }
        ]
      },
    });
    
    const suggestion = response.text.trim();

    if (!suggestion) {
      throw new Error("API вернуло пустую подсказку.");
    }
    // Remove quotes if the API wraps the suggestion in them
    return suggestion.replace(/^"|"$/g, '');
    
  } catch(error) {
    console.error("Ошибка при генерации подсказки:", error);
    if (error instanceof Error) {
      throw new Error(`Ошибка API при генерации подсказки: ${error.message}`);
    }
    throw new Error('Произошла непредвиденная ошибка при генерации подсказки.');
  }
}