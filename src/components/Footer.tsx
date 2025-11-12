import { Anchor, Container, Group, Paper, Text } from '@mantine/core';
import { IconBrandGithub } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { getLatestChangelog } from '../data/changelog';

export function Footer() {
  const { t } = useTranslation();
  const latestChangelog = getLatestChangelog();
  const currentVersion = latestChangelog?.version || '1.0.0';

  return (
    <Paper
      component="footer"
      shadow="md"
      style={{
        padding: '1rem 0',
        marginTop: 'auto',
      }}
    >
      <Container size="md">
        <Group justify="space-between" align="center">
          <Text size="sm" c="dimmed">
            Copyright © 2024 {t('navigation.title')}
          </Text>

          <Group gap="md">
            <Text size="sm" c="dimmed">
              {t('common.version')} {currentVersion}
            </Text>

            <Anchor
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              size="sm"
              c="dimmed"
              style={{ textDecoration: 'none' }}
            >
              <Group gap={4}>
                <IconBrandGithub size={16} />
                GitHub
              </Group>
            </Anchor>
          </Group>
        </Group>
      </Container>
    </Paper>
  );
}
