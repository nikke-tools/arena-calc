import type { Character, LanguageCode, MultiLanguageText } from '@/models/types';

/**
 * Get localized character name based on current language
 * @param name - MultiLanguageName object containing translations
 * @param language - Current language code (may include region like 'en-US')
 * @returns Localized name string, falls back to English if translation not available
 */
export function getLocalizedCharacterName(name: MultiLanguageText, language: string): string {
  // Handle language codes like 'en-US' by taking only the first part
  const languageCode = language.split('-')[0] as LanguageCode;

  // Return the localized name if available, otherwise fall back to English
  return name[languageCode] || name.en || 'Unknown';
}

/**
 * Get localized character name from Character object
 * @param character - Character object
 * @param language - Current language code (may include region like 'en-US')
 * @returns Localized character name string
 */
export function getLocalizedName(character: Character, language: string): string {
  return getLocalizedCharacterName(character.name, language);
}
