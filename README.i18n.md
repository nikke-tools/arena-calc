# Internationalization (i18n) Implementation Guide

This project uses `react-i18next` and `i18next` to implement internationalization, supporting both English and Chinese languages.

## Architecture

- `i18n.ts` - Internationalization configuration file
- `locales/` - Directory for translation files
  - `en/translation.json` - English translations
  - `zh/translation.json` - Chinese translations
- `components/LanguageSwitcher.tsx` - Language switching component

## How to Use

### Adding New Translations

1. Add new key-value pairs to the translation files:

```json
// locales/en/translation.json
{
  "key.path": "English translation"
}

// locales/zh/translation.json
{
  "key.path": "中文翻译"
}
```

### Using Translations in Components

Use the `useTranslation` hook to get the translation function:

```tsx
import { useTranslation } from 'react-i18next';

function MyComponent() {
  const { t } = useTranslation();

  return <div>{t('key.path')}</div>;
}
```

### Adding a New Language

1. Create a new language directory in `src/locales/`, such as `jp`
2. Add translation files with the same structure as other languages
3. Import the new translation file in `i18n.ts` and add it to the resources
4. Add the new language option in the `LanguageSwitcher` component

## Formatting

i18next supports various formatting features, such as:

### Translations with Variables

```json
{ "greeting": "Hello, {{name}}!" }
```

```tsx
t('greeting', { name: 'User' }); // Output: "Hello, User!"
```

### Pluralization

```json
{
  "items": "{{count}} item",
  "items_plural": "{{count}} items"
}
```

```tsx
t('items', { count: 1 }); // Output: "1 item"
t('items', { count: 2 }); // Output: "2 items"
```

## Language Detection

The current implementation uses `i18next-browser-languagedetector` to automatically detect the user's language, with the following priority:

1. localStorage - The user's last selected language
2. navigator - The browser language

## Future Work

- Complete internationalization of all text in the application
- Consider adding support for more languages
- Implement backend integration to load translation files from the server
