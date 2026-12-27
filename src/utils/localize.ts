import type { Language } from './translations';

export function localize(obj: any, language: Language): string {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[language] || obj.id || '';
}

export function localizeArray<T = any>(arr: T[], language: Language): any[] {
  if (!Array.isArray(arr)) return [];
  return arr.map((item: any) => {
    if (typeof item === 'string') return item;
    if (typeof item === 'object' && item !== null) {
      const hasTranslationKeys = 'id' in item || 'en' in item || 'ar' in item;
      const hasComplexKeys =
        'title' in item ||
        'name' in item ||
        'icon' in item ||
        'image' in item ||
        'label' in item ||
        'value' in item ||
        'desc' in item ||
        'role' in item ||
        'bio' in item ||
        'quote' in item ||
        'category' in item ||
        'teaser' in item ||
        'content' in item;

      if (hasTranslationKeys && !hasComplexKeys) {
        return localize(item, language);
      }
    }
    const newItem: Record<string, any> = { ...item };
    for (const key in newItem) {
      const val = newItem[key];
      if (typeof val === 'object' && val !== null && ('id' in val || 'en' in val || 'ar' in val)) {
        newItem[key] = localize(val, language);
      }
    }
    return newItem;
  });
}

export function shuffleArray<T>(array: T[]): T[] {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}
