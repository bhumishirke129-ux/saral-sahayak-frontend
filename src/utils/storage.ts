import type { HistoryRecord, LanguageCode } from '@/types/document';

const LANGUAGE_KEY = 'saral_sahayak_language';
const HISTORY_KEY = 'saral_sahayak_history';
const MAX_HISTORY_ITEMS = 25;

export function loadStoredLanguage(): LanguageCode {
  try {
    const raw = window.localStorage.getItem(LANGUAGE_KEY);
    if (raw === 'mr' || raw === 'hi' || raw === 'en') {
      return raw;
    }
  } catch {
    // Ignore storage access errors in restricted environments
  }
  return 'mr';
}

export function saveStoredLanguage(language: LanguageCode): void {
  try {
    window.localStorage.setItem(LANGUAGE_KEY, language);
  } catch {
    // Ignore storage write errors
  }
}

export function loadHistoryRecords(): HistoryRecord[] {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as HistoryRecord[]) : [];
  } catch {
    return [];
  }
}

export function saveHistoryRecords(records: HistoryRecord[]): void {
  try {
    const trimmed = records.slice(0, MAX_HISTORY_ITEMS);
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors
  }
}
