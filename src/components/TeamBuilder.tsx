import { BattleChargeTimeline } from '@/components/BattleChargeTimeline.tsx';
import type { Character } from '@/models/types';
import { useBattleStore } from '@/stores/battleStore';
import {
  ActionIcon,
  Box,
  Button,
  Group,
  ScrollArea,
  SegmentedControl,
  Stack,
  Text,
  Tooltip,
} from '@mantine/core';
import { IconEraser, IconSwitchVertical } from '@tabler/icons-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CharacterList } from './CharacterList';
import { CompactTeamsDisplay } from './CompactTeamsDisplay';
import { ServerRegionToggle } from './ServerRegionToggle';

interface TeamBuilderProps {
  characters: Character[];
}

export function TeamBuilder({ characters }: TeamBuilderProps) {
  const { t } = useTranslation();

  const [displayMode, setDisplayMode] = useState<'seconds' | 'frames'>('frames');
  const { clearTeam, swapTeams, switchBattle, activeBattleId } = useBattleStore();
  const battle = useBattleStore(state => state.getActiveBattle());

  // Handler for clearing all teams
  const handleClearAllTeams = () => {
    clearTeam(activeBattleId); // Clear both teams
  };

  // Handler for swapping teams
  const handleSwapTeams = () => {
    swapTeams(activeBattleId);
  };

  return (
    <ScrollArea h="100vh" scrollbarSize={8} scrollHideDelay={0}>
      <Stack gap="md" p="md">
        <Box
          style={{
            flexShrink: 0,
            marginTop: 30,
          }}
        >
          <BattleChargeTimeline battle={battle!} displayMode={displayMode} />
        </Box>
        <Group h="100%">
          <Stack style={{ alignSelf: 'flex-start', flex: 2 }}>
            <Group gap="xs">
              <Tooltip label={t('teamBuilder.clearAllCharacters')}>
                <ActionIcon
                  variant="filled"
                  color="orange"
                  onClick={handleClearAllTeams}
                  aria-label="Clear all characters"
                  size="xs"
                  style={{ width: 32, height: 32, paddingRight: 2 }}
                >
                  <IconEraser size={14} />
                </ActionIcon>
              </Tooltip>

              <Tooltip label={t('teamBuilder.swapTeams')}>
                <Button
                  variant="filled"
                  color="green"
                  onClick={handleSwapTeams}
                  aria-label="Swap attack and defense teams"
                  size="xs"
                  style={{ width: 32, height: 32, padding: 0 }}
                >
                  <IconSwitchVertical size={14} />
                </Button>
              </Tooltip>

              <SegmentedControl
                value={displayMode}
                onChange={value => setDisplayMode(value as 'seconds' | 'frames')}
                data={[
                  {
                    label: 'S',
                    value: 'seconds',
                  },
                  {
                    label: 'F',
                    value: 'frames',
                  },
                ]}
                size="sm"
                radius="md"
              />

              <ServerRegionToggle />
            </Group>
            <CompactTeamsDisplay battleId={activeBattleId} battle={battle!} showTeamSelector />

            {/* Battle Selector */}
            <Group justify="center" gap="xs">
              {Array.from({ length: 5 }, (_, i) => i + 1).map(num => {
                const isActive = activeBattleId === String(num);
                return (
                  <Button
                    key={num}
                    onClick={() => switchBattle(String(num))}
                    variant={isActive ? 'filled' : 'outline'}
                    color={isActive ? 'blue' : 'gray'}
                    size="xs"
                    style={{
                      width: 32,
                      height: 32,
                      padding: 0,
                      minWidth: 32,
                      boxSizing: 'border-box',
                      borderRadius: 'sm',
                    }}
                  >
                    <Text fw={700} fz="lg" ff="'Nunito', sans-serif">
                      {num}
                    </Text>
                  </Button>
                );
              })}
            </Group>
          </Stack>
          <Box style={{ flex: 5 }}>
            <CharacterList characters={characters} />
          </Box>
        </Group>
      </Stack>
    </ScrollArea>
  );
}
