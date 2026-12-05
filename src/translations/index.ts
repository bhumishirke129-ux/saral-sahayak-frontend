import type { LanguageCode } from '@/types/document';
import { en } from './en';
import { hi } from './hi';
import { mr } from './mr';
import type { TranslationDictionary } from './schema';

export const translations: Record<LanguageCode, TranslationDictionary> = {
  mr,
  hi,
  en,
};

export const LANGUAGE_OPTIONS: Array<{
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  speechLocale: string;
}> = [
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', speechLocale: 'mr-IN' },
  { code: 'hi', nativeLabel: 'हिंदी', englishLabel: 'Hindi', speechLocale: 'hi-IN' },
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', speechLocale: 'en-IN' },
];

export type { TranslationDictionary };
