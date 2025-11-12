import { TeamSlot } from '@/components/TeamSlot';
import type { BattleState, Character } from '@/models/types';
import { useBattleStore } from '@/stores/battleStore';
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { Box, Flex, Group, Paper, SegmentedControl, Stack } from '@mantine/core';
import { IconShield, IconSword } from '@tabler/icons-react';
import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';

interface CompactTeamsDisplayProps {
  battleId: string;
  battle: BattleState;
  showTeamSelector?: boolean;
}

export function CompactTeamsDisplay({
  battleId,
  battle,
  showTeamSelector = false,
}: CompactTeamsDisplayProps) {
  // Drag and drop state
  const [draggedCharacter, setDraggedCharacter] = useState<Character | null>(null);
  const [draggedTeamType, setDraggedTeamType] = useState<'attack' | 'defense' | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8, // 8px movement required to start drag
      },
    })
  );

  const { moveCharacter } = useBattleStore();

  const hasLinkSkill = (character: Character | null): boolean => {
    return character ? character.id === '007' : false;
  };

  // Drag handlers (copied from TeamBuilder)
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;

    // Extract character data from the active id
    const [teamType, slotIndex] = String(active.id).split('-');
    const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
    const character = team.characters[parseInt(slotIndex)];

    setDraggedCharacter(character);
    setDraggedTeamType(teamType as 'attack' | 'defense' | null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) {
      setDraggedCharacter(null);
      setDraggedTeamType(null);
      return;
    }

    // Parse source and destination
    const [fromTeam, fromSlotStr] = String(active.id).split('-');
    const [toTeam, toSlotStr] = String(over.id).split('-');

    const fromSlot = parseInt(fromSlotStr);
    const toSlot = parseInt(toSlotStr);

    // Get the character being moved
    const fromTeamObj = fromTeam === 'attack' ? battle.attackTeam : battle.defenseTeam;
    const toTeamObj = toTeam === 'attack' ? battle.attackTeam : battle.defenseTeam;
    const movingCharacter = fromTeamObj.characters[fromSlot];

    // Prevent moving same character to different team if character already exists there
    if (fromTeam !== toTeam && movingCharacter) {
      const characterExistsInTargetTeam = toTeamObj.characters.some(
        char => char && char.id === movingCharacter.id
      );
      if (characterExistsInTargetTeam) {
        setDraggedCharacter(null);
        return; // Prevent the move
      }
    }

    // Move/swap characters
    moveCharacter(
      battleId,
      fromSlot,
      toSlot,
      fromTeam as 'attack' | 'defense',
      toTeam as 'attack' | 'defense'
    );
  };
  const { selectedTeamType, setTeamType } = useBattleStore();
  const handleTeamChange = useCallback(
    (value: string) => {
      setTeamType(value as 'attack' | 'defense');
    },
    [setTeamType]
  );

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <Paper style={{ boxShadow: 'none' }}>
        <Group justify="center" align="center">
          {/* Left: Teams Display */}
          <Stack gap="md">
            {/* Defense Team Preview */}
            <Flex gap="xs">
              {battle.defenseTeam.characters.map((character, index) => (
                <TeamSlot
                  key={`defense-${index}-${character ? character.id : 'empty'}`}
                  character={character || null}
                  index={index}
                  teamType="defense"
                  dragId={`defense-${index}`}
                  battleId={battleId}
                  hasLinkSkill={hasLinkSkill(character)}
                />
              ))}
            </Flex>

            {/* Attack Team Preview */}
            <Flex gap="xs">
              {battle.attackTeam.characters.map((character, index) => (
                <TeamSlot
                  key={`attack-${index}-${character ? character.id : 'empty'}`}
                  character={character || null}
                  index={index}
                  teamType="attack"
                  dragId={`attack-${index}`}
                  battleId={battleId}
                  hasLinkSkill={hasLinkSkill(character)}
                />
              ))}
            </Flex>
          </Stack>

          {/* Right: Team Selector (Optional) */}
          {showTeamSelector && (
            <Box>
              <SegmentedControl
                value={selectedTeamType}
                onChange={handleTeamChange}
                orientation="vertical"
                data={[
                  {
                    label: (
                      <Flex align="center" justify="center" w="100%" h="100%">
                        <IconShield size={16} />
                      </Flex>
                    ),
                    value: 'defense',
                  },
                  {
                    label: (
                      <Flex align="center" justify="center" w="100%" h="100%">
                        <IconSword size={16} />
                      </Flex>
                    ),
                    value: 'attack',
                  },
                ]}
                color="blue"
                radius="md"
                size="md"
              />
            </Box>
          )}
        </Group>
      </Paper>

      {createPortal(
        <DragOverlay dropAnimation={null}>
          {draggedCharacter ? (
            <Box
              style={{
                opacity: 0.85,
                transform: 'scale(1.05)',
                boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
                position: 'fixed',
                zIndex: 9999,
              }}
            >
              <TeamSlot
                character={draggedCharacter}
                index={0}
                teamType={draggedTeamType || 'attack'}
                isDragging
                battleId={battleId}
              />
            </Box>
          ) : null}
        </DragOverlay>,
        document.body
      )}
    </DndContext>
  );
}
