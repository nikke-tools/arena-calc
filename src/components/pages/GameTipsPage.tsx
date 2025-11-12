import { AppShell, Badge, Box, Card, Container, Stack, Tabs, Text, Title } from '@mantine/core';
import { IconInfoCircle, IconSettings, IconSword, IconTarget } from '@tabler/icons-react';
import { useTranslation } from 'react-i18next';
import { useServerRegionStore } from '@/stores/serverRegionStore';

export function GameTipsPage() {
  const { t } = useTranslation();

  // Get server region state
  const region = useServerRegionStore(state => state.region);

  return (
    <AppShell h="100vh" style={{ overflow: 'hidden' }}>
      <Box h="100vh" style={{ display: 'flex', flexDirection: 'column' }}>
        <Container size="xl" style={{ flex: 1, overflow: 'auto' }} py="md">
          <Stack gap="lg">
            <Box>
              <Title order={1} mb="xs">
                {t('navigation.gameTips')}
              </Title>
              <Text c="dimmed">{t('gameTips.description')}</Text>
              <Badge variant="light" color={region === 'global' ? 'blue' : 'orange'} mt="xs">
                {t(`serverRegion.${region}`)}
              </Badge>
            </Box>

            <Tabs defaultValue="general" variant="pills">
              <Tabs.List mb="lg">
                <Tabs.Tab value="general" leftSection={<IconInfoCircle size={16} />}>
                  {t('gameTips.categories.general')}
                </Tabs.Tab>
                <Tabs.Tab value="battle" leftSection={<IconSword size={16} />}>
                  {t('gameTips.categories.battle')}
                </Tabs.Tab>
                <Tabs.Tab value="team" leftSection={<IconTarget size={16} />}>
                  {t('gameTips.categories.team')}
                </Tabs.Tab>
                <Tabs.Tab value="settings" leftSection={<IconSettings size={16} />}>
                  {t('gameTips.categories.settings')}
                </Tabs.Tab>
              </Tabs.List>

              <Tabs.Panel value="general">
                <Stack gap="md">
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.general.tip1.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.general.tip1.content')}</Text>
                  </Card>
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.general.tip2.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.general.tip2.content')}</Text>
                  </Card>
                </Stack>
              </Tabs.Panel>

              <Tabs.Panel value="battle">
                <Stack gap="md">
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.battle.tip1.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.battle.tip1.content')}</Text>
                  </Card>
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.battle.tip2.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.battle.tip2.content')}</Text>
                  </Card>
                </Stack>
              </Tabs.Panel>

              <Tabs.Panel value="team">
                <Stack gap="md">
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.team.tip1.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.team.tip1.content')}</Text>
                  </Card>
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.team.tip2.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.team.tip2.content')}</Text>
                  </Card>
                </Stack>
              </Tabs.Panel>

              <Tabs.Panel value="settings">
                <Stack gap="md">
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.settings.tip1.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.settings.tip1.content')}</Text>
                  </Card>
                  <Card withBorder radius="md" p="lg">
                    <Title order={4} mb="sm">
                      {t('gameTips.settings.tip2.title')}
                    </Title>
                    <Text size="sm">{t('gameTips.settings.tip2.content')}</Text>
                  </Card>
                </Stack>
              </Tabs.Panel>
            </Tabs>
          </Stack>
        </Container>
      </Box>
    </AppShell>
  );
}
