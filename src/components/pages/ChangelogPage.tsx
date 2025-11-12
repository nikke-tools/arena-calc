import { getAllChangelogs } from '@/data/changelog';
import { useChangelog } from '@/hooks/useChangelog';
import type { MultiLanguageText } from '@/models/types';
import { Badge, Box, Card, Container, Group, List, Stack, Text, Title } from '@mantine/core';

export function ChangelogPage() {
  const {
    getText,
    getBadgeColor,
    getBadgeText,
    getSectionTitles,
    getSectionColors,
    currentLanguage,
  } = useChangelog();
  const changelogs = getAllChangelogs();
  const sectionTitles = getSectionTitles();
  const sectionColors = getSectionColors();

  const renderChangeSection = (title: string, items: MultiLanguageText[], color: string) => {
    if (!items || items.length === 0) return null;

    return (
      <Box>
        <Text fw={600} c={color} size="sm" mb="xs">
          {title}
        </Text>
        <List size="sm" spacing="xs">
          {items.map((item, index) => (
            <List.Item key={index}>{getText(item)}</List.Item>
          ))}
        </List>
      </Box>
    );
  };

  return (
    <Box h="100vh" style={{ display: 'flex', flexDirection: 'column' }}>
      <Container size="xl" style={{ maxWidth: '30vw', flex: 1, overflow: 'auto' }} py="md">
        <Stack gap="lg">
          <Box>
            <Title order={1} mb="xs">
              {currentLanguage === 'zh' ? '更新日志' : 'Changelog'}
            </Title>
            <Text c="dimmed">
              {currentLanguage === 'zh' ? '版本历史与更新记录' : 'Version history and updates'}
            </Text>
          </Box>

          <Stack gap="md">
            {changelogs.map(changelog => (
              <Card key={changelog.version} withBorder radius="md" p="lg">
                <Stack gap="md">
                  <Group justify="space-between" align="flex-start">
                    <Group gap="sm">
                      <Title order={3}>v{changelog.version}</Title>
                      <Badge color={getBadgeColor(changelog.type)} variant="light">
                        {getBadgeText(changelog.type)}
                      </Badge>
                    </Group>
                    <Text c="dimmed" size="sm">
                      {changelog.date}
                    </Text>
                  </Group>

                  <Stack gap="md">
                    {renderChangeSection(
                      sectionTitles.added,
                      changelog.changes.added || [],
                      sectionColors.added
                    )}
                    {renderChangeSection(
                      sectionTitles.changed,
                      changelog.changes.changed || [],
                      sectionColors.changed
                    )}
                    {renderChangeSection(
                      sectionTitles.fixed,
                      changelog.changes.fixed || [],
                      sectionColors.fixed
                    )}
                    {renderChangeSection(
                      sectionTitles.removed,
                      changelog.changes.removed || [],
                      sectionColors.removed
                    )}
                  </Stack>
                </Stack>
              </Card>
            ))}
          </Stack>
        </Stack>
      </Container>
    </Box>
  );
}
