import styles from '@/components/TeamSlot.module.css';
import type { Character } from '@/models/types';
import { useDraggable, useDroppable } from '@dnd-kit/core';
import { Box, Paper, Text, useComputedColorScheme } from '@mantine/core';
import { Portrait } from './Portrait';
import { CSS } from '@dnd-kit/utilities';
import { useCallback } from 'react';
import { useBattleStore } from '@/stores/battleStore';

interface TeamSlotProps {
  character: Character | null;
  index: number;
  teamType: 'attack' | 'defense';
  dragId?: string;
  isDragging?: boolean;
  battleId: string;
  hasLinkSkill?: boolean;
  size?: number;
}

export function TeamSlot({
  character,
  index,
  teamType,
  dragId,
  isDragging = false,
  battleId,
  hasLinkSkill,
  size = 64,
}: TeamSlotProps) {
  // Set up drag functionality for characters
  const {
    attributes: dragAttributes,
    listeners: dragListeners,
    setNodeRef: setDragNodeRef,
    isDragging: isDraggingActive,
    transform,
  } = useDraggable({
    id: dragId || `${teamType}-${index}`,
    disabled: !character || isDragging, // Only allow dragging if there's a character and not already dragging
  });

  // Set up drop functionality for all slots
  const { setNodeRef: setDropNodeRef, isOver } = useDroppable({
    id: dragId || `${teamType}-${index}`,
  });
  const colorScheme = useComputedColorScheme();
  const isDark = colorScheme === 'dark';
  const { setTeamType } = useBattleStore();
  const handleClick = useCallback(() => {
    if (!battleId) return;
    setTeamType(teamType);
  }, [battleId, teamType, setTeamType]);

  return (
    <Box
      ref={setDropNodeRef}
      style={{
        position: 'relative',
      }}
      className={isOver ? styles.breathing : ''}
    >
      <Paper
        shadow="sm"
        p="xs"
        radius="md"
        withBorder
        onClick={handleClick}
        style={{
          cursor: 'pointer',
          height: size,
          width: size,
          border: `2px dashed ${isDark ? '#888' : '#ccc'}`,
          background: isDark ? 'var(--mantine-color-dark-6)' : 'var(--mantine-color-gray-0)',
          borderRadius: 8,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          boxShadow: isDark ? '0 0 0 1px rgba(255, 255, 255, 0.1)' : '0 0 0 1px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Text
          c="dimmed"
          ta="center"
          size="sm"
          fw={700}
          style={{
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
            fontSize: '16px',
            letterSpacing: '0.5px',
            textRendering: 'optimizeLegibility',
            WebkitFontSmoothing: 'antialiased',
            MozOsxFontSmoothing: 'grayscale',
          }}
        >
          P{index + 1}
        </Text>
      </Paper>

      {/* Show character slot on top when character exists */}
      {character && (
        <Box
          ref={setDragNodeRef}
          style={{
            transform: CSS.Transform.toString(transform),
            position: 'absolute',
            top: 0,
            left: 0,
          }}
          {...dragAttributes}
          {...dragListeners}
        >
          <Box
            style={{
              position: 'relative',
              width: size,
              height: size,
              border: `3px solid ${isDark ? '#888' : '#bbb'}`,
              padding: 0,
              background: isDark ? '#333' : '#e0e0e0',
              boxShadow: isDark
                ? '0 0 0 1px rgba(255, 255, 255, 0.15)'
                : '0 0 0 1px rgba(0, 0, 0, 0.1)',
              borderRadius: 4,
              overflow: 'visible',
              userSelect: 'none',
              cursor: isDraggingActive ? 'grabbing' : 'grab',
            }}
          >
            <Portrait
              character={character}
              teamType={teamType}
              battleId={battleId}
              index={index}
              hasLinkSkill={hasLinkSkill}
            />
          </Box>
        </Box>
      )}
    </Box>
  );
}
