import { useTranslation } from 'react-i18next';
import type { MultiLanguageText } from '../models/types';

export function useChangelog() {
  const { i18n } = useTranslation();
  const currentLanguage = i18n.language as keyof MultiLanguageText;

  // Get text in current language with fallback to English
  const getText = (item: MultiLanguageText): string => {
    if (currentLanguage === 'en') return item.en;
    return item[currentLanguage] || item.en;
  };

  // Get badge color based on version type
  const getBadgeColor = (type: string) => {
    switch (type) {
      case 'major':
        return 'red';
      case 'minor':
        return 'blue';
      case 'patch':
        return 'green';
      default:
        return 'gray';
    }
  };

  // Get badge text based on version type
  const getBadgeText = (type: string) => {
    switch (type) {
      case 'major':
        return currentLanguage === 'zh' ? '重大更新' : 'Major Update';
      case 'minor':
        return currentLanguage === 'zh' ? '功能更新' : 'Feature Update';
      case 'patch':
        return currentLanguage === 'zh' ? '问题修复' : 'Bug Fix';
      default:
        return type;
    }
  };

  // Get localized section titles
  const getSectionTitles = () => ({
    added: currentLanguage === 'zh' ? '🎉 新增功能' : '🎉 New Features',
    changed: currentLanguage === 'zh' ? '⚡ 功能改进' : '⚡ Improvements',
    fixed: currentLanguage === 'zh' ? '🐛 问题修复' : '🐛 Bug Fixes',
    removed: currentLanguage === 'zh' ? '🗑️ 移除功能' : '🗑️ Removed',
  });

  // Get section colors
  const getSectionColors = () => ({
    added: 'green',
    changed: 'blue',
    fixed: 'orange',
    removed: 'red',
  });

  return {
    getText,
    getBadgeColor,
    getBadgeText,
    getSectionTitles,
    getSectionColors,
    currentLanguage,
  };
}
