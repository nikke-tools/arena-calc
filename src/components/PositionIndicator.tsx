import { Box, Text } from '@mantine/core';
import { IconShield, IconSwords } from '@tabler/icons-react';

interface PositionIndicatorProps {
  selectedTeamType: 'attack' | 'defense' | undefined;
  pos: number | undefined;
}

export function PositionIndicator({ pos, selectedTeamType }: PositionIndicatorProps) {
  if (!pos || !selectedTeamType) return null;

  return (
    <Box
      style={{
        position: 'absolute',
        top: 2,
        right: 2,
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}
    >
      <Box
        style={{
          backgroundColor: selectedTeamType === 'attack' ? '#2196F3' : '#f44336',
          borderRadius: '8px',
          padding: '1px 3px',
          display: 'flex',
          alignItems: 'center',
          gap: '1px',
          minWidth: '22px',
          height: '16px',
        }}
      >
        {selectedTeamType === 'attack' ? (
          <IconSwords size={10} color="white" />
        ) : (
          <IconShield size={10} color="white" />
        )}
        <Text size="10px" c="white" fw={700} lh={1} style={{ lineHeight: '10px' }}>
          {pos}
        </Text>
      </Box>
    </Box>
  );
}
