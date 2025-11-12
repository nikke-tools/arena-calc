import { ActionIcon, Menu, rem } from '@mantine/core';
import { IconLanguage } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';

export function LanguageSwitcher() {
  const { i18n } = useTranslation();

  const changeLanguage = (value: string) => {
    i18n.changeLanguage(value);
  };

  return (
    <Menu position="bottom-end" withArrow shadow="md">
      <Menu.Target>
        <ActionIcon variant="subtle" size="lg" radius="xl" aria-label="Change language">
          <IconLanguage style={{ width: rem(20), height: rem(20) }} stroke={1.5} />
        </ActionIcon>
      </Menu.Target>
      <Menu.Dropdown>
        <Menu.Label>Language / 语言</Menu.Label>
        <Menu.Item
          onClick={() => changeLanguage('en')}
          fw={i18n.language === 'en' ? 'bold' : 'normal'}
          rightSection={i18n.language === 'en' ? '✓' : undefined}
        >
          English
        </Menu.Item>
        <Menu.Item
          onClick={() => changeLanguage('zh')}
          fw={i18n.language === 'zh' ? 'bold' : 'normal'}
          rightSection={i18n.language === 'zh' ? '✓' : undefined}
        >
          中文
        </Menu.Item>
        <Menu.Item
          onClick={() => changeLanguage('ko')}
          fw={i18n.language === 'ko' ? 'bold' : 'normal'}
          rightSection={i18n.language === 'ko' ? '✓' : undefined}
        >
          한국어
        </Menu.Item>
        <Menu.Item
          onClick={() => changeLanguage('ja')}
          fw={i18n.language === 'ja' ? 'bold' : 'normal'}
          rightSection={i18n.language === 'ja' ? '✓' : undefined}
        >
          日本語
        </Menu.Item>
        <Menu.Item
          onClick={() => changeLanguage('fr')}
          fw={i18n.language === 'fr' ? 'bold' : 'normal'}
          rightSection={i18n.language === 'fr' ? '✓' : undefined}
        >
          Français
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
