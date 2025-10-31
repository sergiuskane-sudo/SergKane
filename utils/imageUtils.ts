export function fileToBase64(file: File): Promise<{ base64: string, mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('FileReader не вернул строку.'));
      }
      // The result is a data URL: "data:image/png;base64,iVBORw0KGgo..."
      // We need to extract just the base64 part.
      const base64String = reader.result.split(',')[1];
      if (!base64String) {
        return reject(new Error('Не удалось извлечь строку base64 из файла.'));
      }
      resolve({ base64: base64String, mimeType: file.type });
    };
    reader.onerror = (error) => reject(error);
  });
}