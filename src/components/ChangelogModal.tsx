import { useChangelog } from '@/hooks/useChangelog';
import type { ChangelogEntry, MultiLanguageText } from '@/models/types';
import { Badge, Box, Button, Card, Group, List, Modal, Stack, Text, Title } from '@mantine/core';
import { IconCheck } from '@tabler/icons-react';

interface ChangelogModalProps {
  opened: boolean;
  onClose: () => void;
  changelog: ChangelogEntry;
}

export function ChangelogModal({ opened, onClose, changelog }: ChangelogModalProps) {
  const {
    getText,
    getBadgeColor,
    getBadgeText,
    getSectionTitles,
    getSectionColors,
    currentLanguage,
  } = useChangelog();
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
            <List.Item key={index}>
              <Box style={{ padding: '0 8px 0 0' }}>{getText(item)}</Box>
            </List.Item>
          ))}
        </List>
      </Box>
    );
  };

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={
        <Group gap="sm">
          <Title order={3}>{currentLanguage === 'zh' ? '更新日志' : "What's New"}</Title>
          <Badge color={getBadgeColor(changelog.type)} variant="light">
            v{changelog.version}
          </Badge>
          <Badge color={getBadgeColor(changelog.type)} variant="outline">
            {getBadgeText(changelog.type)}
          </Badge>
        </Group>
      }
      size="lg"
      centered
      closeOnClickOutside={false}
      closeOnEscape={false}
      withCloseButton={false}
    >
      <Stack gap="lg">
        <Card withBorder radius="md" p="md">
          <Stack gap="md">
            <Group justify="space-between">
              <Text c="dimmed" size="sm">
                {currentLanguage === 'zh' ? '发布日期' : 'Release Date'}: {changelog.date}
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

        <Group justify="flex-end">
          <Button leftSection={<IconCheck size={16} />} onClick={onClose} size="md">
            {currentLanguage === 'zh' ? '我知道了' : 'Got it!'}
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
