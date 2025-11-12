import { CharacterList } from '@/components/CharacterList';
import { CompactTeamsDisplay } from '@/components/CompactTeamsDisplay';
import { gameData } from '@/data/loader';
import type { ServerRegion } from '@/models/types';
import { useBattleStore } from '@/stores/battleStore';
import { useServerRegionStore } from '@/stores/serverRegionStore';
import { Box, Modal, Stack } from '@mantine/core';
import { useTranslation } from 'react-i18next';

interface CharacterSelectionModalProps {
  opened: boolean;
  onClose: () => void;
  battleId: string;
}

export function CharacterSelectionModal({
  opened,
  onClose,
  battleId,
}: CharacterSelectionModalProps) {
  const { t } = useTranslation();

  // Get store data
  const { getCurrentBattleStates } = useBattleStore();
  const { region } = useServerRegionStore();

  // Get available characters for current region
  const availableCharacters = gameData
    .getCharactersByRegion(region as ServerRegion)
    .filter(char => !char.rarelyUsed); // Use rarelyUsed instead of visible

  // Find current battle
  const battle = getCurrentBattleStates().find(b => b.id === battleId);
  if (!battle) return null;

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={t('characterSelection.title')}
      size="xl"
      centered
      styles={{
        content: {
          height: '80vh',
        },
        body: {
          height: 'calc(80vh - 60px)',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <Stack gap="md" style={{ height: '100%' }}>
        {/* Compact Teams Display with Team Selector */}
        <CompactTeamsDisplay battleId={battleId} battle={battle} showTeamSelector={true} />

        {/* Character Selection */}
        <Box style={{ flex: 1, minHeight: 0 }}>
          <CharacterList characters={availableCharacters} />
        </Box>
      </Stack>
    </Modal>
  );
}
