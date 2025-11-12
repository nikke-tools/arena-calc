import type {
  BattleState,
  Character,
  CharacterLinkStatus,
  ServerRegion,
  Team,
} from '@/models/types';
import { LinkState } from '@/models/types';
import { useServerRegionStore } from '@/stores/serverRegionStore';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

const MAX_CHARS_PER_TEAM = 5;
const TOTAL_BATTLES = 5;

interface BattleStore {
  // State
  battleStates: Record<ServerRegion, BattleState[]>;
  activeBattleId: string;
  previousBattleId: string | null;
  selectedTeamType: 'attack' | 'defense';

  // Actions
  selectCharacter: (character: Character) => void;
  removeCharacter: (battleId: string, slotIndex: number, teamType: 'attack' | 'defense') => void;
  moveCharacter: (
    battleId: string,
    fromSlot: number,
    toSlot: number,
    fromTeam: 'attack' | 'defense',
    toTeam: 'attack' | 'defense'
  ) => void;
  clearTeam: (battleId: string, teamType?: 'attack' | 'defense') => void;
  swapTeams: (battleId: string) => void;
  switchBattle: (battleId: string) => void;
  setTeamType: (teamType: 'attack' | 'defense') => void;

  // Link actions
  startLinkSelection: (battleId: string, teamType: 'attack' | 'defense', casterId: string) => void;
  selectLinkTarget: (battleId: string, teamType: 'attack' | 'defense', targetId: string) => void;
  cancelLinkSelection: (battleId: string, teamType: 'attack' | 'defense') => void;
  breakLink: (battleId: string, teamType: 'attack' | 'defense') => void;

  // Computed selectors
  getActiveBattle: () => BattleState | undefined;
  getAllUsedCharacterIds: () => string[];
  getCurrentBattleTeam: () => Team | null;
  getBattleUsedCharacterIds: (battleId: string) => string[];
  getCurrentBattleStates: () => BattleState[];
  getCharacterPositionInfo: (characterId: string) => {
    teamType: 'attack' | 'defense';
    position: number;
  } | null;
  getCharacterLinkState: (
    battleId: string,
    teamType: 'attack' | 'defense',
    characterId: string
  ) => LinkState;
}

// Helper function to create initial team
const createInitialTeam = (teamType: 'attack' | 'defense'): Team => ({
  characters: Array(MAX_CHARS_PER_TEAM).fill(null),
  linkStatus: null,
  teamType,
});

// Helper function to create initial battle states
const createInitialBattleStates = (): BattleState[] =>
  Array.from({ length: TOTAL_BATTLES }, (_, index) => ({
    id: String(index + 1),
    attackTeam: createInitialTeam('attack'),
    defenseTeam: createInitialTeam('defense'),
  }));

export const useBattleStore = create<BattleStore>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        battleStates: {
          global: createInitialBattleStates(),
          china: createInitialBattleStates(),
        },
        activeBattleId: '1',
        previousBattleId: null,
        selectedTeamType: 'attack',

        // Character selection logic
        selectCharacter: character => {
          const { battleStates, activeBattleId, selectedTeamType } = get();
          const serverRegion = useServerRegionStore.getState().region;

          const battleIndex = battleStates[serverRegion].findIndex(b => b.id === activeBattleId);
          if (battleIndex === -1) return;

          const battle = battleStates[serverRegion][battleIndex];
          const targetTeam = selectedTeamType === 'attack' ? battle.attackTeam : battle.defenseTeam;

          // Check if character is already in current team
          const isAlreadyInTeam = targetTeam.characters.some(char => char?.id === character.id);

          if (isAlreadyInTeam) {
            // Remove character from team
            const newCharacters = targetTeam.characters.map(char =>
              char?.id === character.id ? null : char
            );

            // Check if we need to clear link status
            let newLinkStatus = targetTeam.linkStatus;
            if (targetTeam.linkStatus) {
              // If removing the caster, clear entire link status
              if (targetTeam.linkStatus.casterId === character.id) {
                newLinkStatus = null;
              }
              // If removing a target, remove it from targets list
              else if (targetTeam.linkStatus.targetIds.includes(character.id)) {
                newLinkStatus = {
                  ...targetTeam.linkStatus,
                  targetIds: targetTeam.linkStatus.targetIds.filter(id => id !== character.id),
                };
              }
            }

            set(state => ({
              battleStates: {
                ...state.battleStates,
                [serverRegion]: state.battleStates[serverRegion].map((b, index) =>
                  index === battleIndex
                    ? {
                        ...b,
                        [selectedTeamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                          ...targetTeam,
                          characters: newCharacters,
                          linkStatus: newLinkStatus,
                        },
                      }
                    : b
                ),
              },
            }));
            return;
          }

          const slotIndex = targetTeam.characters.findIndex(slot => slot === null);
          if (slotIndex === -1) return; // Team is full

          const newCharacters = [...targetTeam.characters];
          newCharacters[slotIndex] = character;

          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map((b, index) =>
                index === battleIndex
                  ? {
                      ...b,
                      [selectedTeamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                        ...targetTeam,
                        characters: newCharacters,
                      },
                    }
                  : b
              ),
            },
          }));
        },

        removeCharacter: (battleId, slotIndex, teamType) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => {
            const battle = state.battleStates[serverRegion].find(b => b.id === battleId);
            if (!battle) return state;

            const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
            const removedCharacter = team.characters[slotIndex];

            // Check if we need to clear link status
            let newLinkStatus = team.linkStatus;
            if (team.linkStatus && removedCharacter) {
              // If removing the caster, clear entire link status
              if (team.linkStatus.casterId === removedCharacter.id) {
                newLinkStatus = null;
              }
              // If removing a target, remove it from targets list
              else if (team.linkStatus.targetIds.includes(removedCharacter.id)) {
                newLinkStatus = {
                  ...team.linkStatus,
                  targetIds: team.linkStatus.targetIds.filter(id => id !== removedCharacter.id),
                };
              }
            }

            const newCharacters = [...team.characters];
            newCharacters[slotIndex] = null;

            return {
              ...state,
              battleStates: {
                ...state.battleStates,
                [serverRegion]: state.battleStates[serverRegion].map(battle => {
                  if (battle.id !== battleId) return battle;

                  return {
                    ...battle,
                    [teamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                      ...team,
                      characters: newCharacters,
                      linkStatus: newLinkStatus,
                    },
                  };
                }),
              },
            };
          });
        },

        moveCharacter: (battleId, fromSlot, toSlot, fromTeam, toTeam) => {
          const serverRegion = useServerRegionStore.getState().region;

          // Helper function to update link status when characters move
          const updateLinkStatus = (
            originalLinkStatus: CharacterLinkStatus | null,
            charactersAfterMove: (Character | null)[]
          ) => {
            if (!originalLinkStatus) return null;

            // Get all character IDs currently in this team after the move
            const currentCharacterIds = charactersAfterMove
              .filter(char => char !== null)
              .map(char => char!.id);

            // Check if caster is still in this team
            const casterStillInTeam =
              originalLinkStatus.casterId &&
              currentCharacterIds.includes(originalLinkStatus.casterId);
            if (!casterStillInTeam) {
              return null; // Clear link if caster is no longer in team
            }

            // Filter targets to only include those still in this team
            const validTargets = originalLinkStatus.targetIds.filter((targetId: string) =>
              currentCharacterIds.includes(targetId)
            );

            return {
              casterId: originalLinkStatus.casterId,
              targetIds: validTargets,
            };
          };

          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                const fromTeamObj = fromTeam === 'attack' ? battle.attackTeam : battle.defenseTeam;
                const toTeamObj = toTeam === 'attack' ? battle.attackTeam : battle.defenseTeam;

                if (fromTeam === toTeam) {
                  // Same team: perform swap
                  const newCharacters = [...fromTeamObj.characters];
                  const fromCharacter = newCharacters[fromSlot];
                  const toCharacter = newCharacters[toSlot];

                  // Swap characters
                  newCharacters[fromSlot] = toCharacter;
                  newCharacters[toSlot] = fromCharacter;

                  // Update link status
                  const newLinkStatus = updateLinkStatus(fromTeamObj.linkStatus, newCharacters);

                  return {
                    ...battle,
                    [fromTeam === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                      ...fromTeamObj,
                      characters: newCharacters,
                      linkStatus: newLinkStatus,
                    },
                  };
                } else {
                  // Different teams: move character
                  const newFromCharacters = [...fromTeamObj.characters];
                  const newToCharacters = [...toTeamObj.characters];

                  // Get characters at source and destination
                  const fromCharacter = newFromCharacters[fromSlot];
                  const toCharacter = newToCharacters[toSlot];

                  // Perform the move
                  newToCharacters[toSlot] = fromCharacter;
                  newFromCharacters[fromSlot] = toCharacter;

                  const newFromLinkStatus = updateLinkStatus(
                    fromTeamObj.linkStatus,
                    newFromCharacters
                  );
                  const newToLinkStatus = updateLinkStatus(toTeamObj.linkStatus, newToCharacters);

                  return {
                    ...battle,
                    attackTeam:
                      fromTeam === 'attack'
                        ? {
                            ...fromTeamObj,
                            characters: newFromCharacters,
                            linkStatus: newFromLinkStatus,
                          }
                        : toTeam === 'attack'
                          ? {
                              ...toTeamObj,
                              characters: newToCharacters,
                              linkStatus: newToLinkStatus,
                            }
                          : battle.attackTeam,
                    defenseTeam:
                      fromTeam === 'defense'
                        ? {
                            ...fromTeamObj,
                            characters: newFromCharacters,
                            linkStatus: newFromLinkStatus,
                          }
                        : toTeam === 'defense'
                          ? {
                              ...toTeamObj,
                              characters: newToCharacters,
                              linkStatus: newToLinkStatus,
                            }
                          : battle.defenseTeam,
                  };
                }
              }),
            },
          }));
        },

        clearTeam: (battleId, teamType) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                if (teamType === 'attack') {
                  return {
                    ...battle,
                    attackTeam: {
                      ...battle.attackTeam,
                      characters: Array(MAX_CHARS_PER_TEAM).fill(null),
                      linkStatus: null,
                    },
                  };
                } else if (teamType === 'defense') {
                  return {
                    ...battle,
                    defenseTeam: {
                      ...battle.defenseTeam,
                      characters: Array(MAX_CHARS_PER_TEAM).fill(null),
                      linkStatus: null,
                    },
                  };
                } else {
                  // Clear both teams
                  return {
                    ...battle,
                    attackTeam: {
                      ...battle.attackTeam,
                      characters: Array(MAX_CHARS_PER_TEAM).fill(null),
                      linkStatus: null,
                    },
                    defenseTeam: {
                      ...battle.defenseTeam,
                      characters: Array(MAX_CHARS_PER_TEAM).fill(null),
                      linkStatus: null,
                    },
                  };
                }
              }),
            },
          }));
        },

        swapTeams: battleId => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                // Swap the characters between attack and defense teams
                return {
                  ...battle,
                  attackTeam: {
                    ...battle.defenseTeam,
                    teamType: 'attack', // Keep the correct team type
                  },
                  defenseTeam: {
                    ...battle.attackTeam,
                    teamType: 'defense', // Keep the correct team type
                  },
                };
              }),
            },
          }));
        },

        switchBattle: battleId => {
          const { activeBattleId } = get();
          set({
            previousBattleId: activeBattleId,
            activeBattleId: battleId,
          });
        },

        setTeamType: teamType => {
          if (teamType === get().selectedTeamType) return;
          set({ selectedTeamType: teamType });
        },

        // Link actions
        startLinkSelection: (battleId, teamType, casterId) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
                return {
                  ...battle,
                  [teamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                    ...team,
                    linkStatus: { casterId, targetIds: [] },
                  },
                };
              }),
            },
          }));
        },

        selectLinkTarget: (battleId, teamType, targetId) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
                if (!team.linkStatus) return battle;

                const { targetIds } = team.linkStatus;
                const isAlreadySelected = targetIds.includes(targetId);

                let newTargetIds;
                if (isAlreadySelected) {
                  // Remove target from selection
                  newTargetIds = targetIds.filter(id => id !== targetId);
                } else if (targetIds.length < 2) {
                  // Add target to selection
                  newTargetIds = [...targetIds, targetId];
                } else {
                  // Already have 2 targets, don't add more
                  return battle;
                }

                return {
                  ...battle,
                  [teamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                    ...team,
                    linkStatus: {
                      ...team.linkStatus,
                      targetIds: newTargetIds,
                    },
                  },
                };
              }),
            },
          }));
        },

        // Cancel link selection or break existing link - same functionality
        cancelLinkSelection: (battleId, teamType) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            battleStates: {
              ...state.battleStates,
              [serverRegion]: state.battleStates[serverRegion].map(battle => {
                if (battle.id !== battleId) return battle;

                const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
                return {
                  ...battle,
                  [teamType === 'attack' ? 'attackTeam' : 'defenseTeam']: {
                    ...team,
                    linkStatus: null,
                  },
                };
              }),
            },
          }));
        },

        // Alias for cancelLinkSelection - same functionality
        breakLink: (battleId, teamType) => get().cancelLinkSelection(battleId, teamType),

        // Computed selectors
        getActiveBattle: () => {
          const { battleStates, activeBattleId } = get();
          const serverRegion = useServerRegionStore.getState().region;
          return battleStates[serverRegion].find(battle => battle.id === activeBattleId);
        },

        getAllUsedCharacterIds: () => {
          const { battleStates } = get();
          const serverRegion = useServerRegionStore.getState().region;
          const usedIds = new Set<string>();

          battleStates[serverRegion].forEach(battle => {
            // Check both attack and defense teams
            battle.attackTeam.characters.forEach(char => {
              if (char) usedIds.add(char.id);
            });
            battle.defenseTeam.characters.forEach(char => {
              if (char) usedIds.add(char.id);
            });
          });

          return Array.from(usedIds);
        },

        getCurrentBattleTeam: () => {
          const { battleStates, activeBattleId, selectedTeamType } = get();
          const serverRegion = useServerRegionStore.getState().region;
          const currentBattle = battleStates[serverRegion].find(
            battle => battle.id === activeBattleId
          );
          if (!currentBattle) return null;

          return currentBattle[selectedTeamType === 'attack' ? 'attackTeam' : 'defenseTeam'];
        },

        getBattleUsedCharacterIds: battleId => {
          const { battleStates } = get();
          const serverRegion = useServerRegionStore.getState().region;
          const battle = battleStates[serverRegion].find(b => b.id === battleId);
          if (!battle) return [];

          return battle.attackTeam.characters.filter(char => char !== null).map(char => char!.id);
        },

        getCurrentBattleStates: () => {
          const { battleStates } = get();
          const serverRegion = useServerRegionStore.getState().region;
          return battleStates[serverRegion];
        },

        getCharacterPositionInfo: characterId => {
          const { battleStates, activeBattleId, selectedTeamType } = get();
          const serverRegion = useServerRegionStore.getState().region;
          const battle = battleStates[serverRegion].find(b => b.id === activeBattleId);
          if (!battle) return null;

          const team = battle[selectedTeamType === 'attack' ? 'attackTeam' : 'defenseTeam'];
          const position = team.characters.findIndex(char => char?.id === characterId);
          if (position === -1) return null;

          return {
            teamType: selectedTeamType,
            position: position + 1,
            currentTeam: selectedTeamType,
          };
        },

        getCharacterLinkState: (battleId, teamType, characterId) => {
          const { battleStates } = get();
          const serverRegion = useServerRegionStore.getState().region;
          const battle = battleStates[serverRegion].find(b => b.id === battleId);
          if (!battle) return LinkState.NONE;

          const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
          const linkStatus = team.linkStatus;

          if (!linkStatus) {
            return LinkState.NONE;
          }

          // Check if this is the caster
          if (linkStatus.casterId === characterId) {
            return linkStatus.targetIds.length === 2 ? LinkState.LINKED : LinkState.CASTING;
          }

          // Check if this is a selected target
          if (linkStatus.targetIds.includes(characterId)) {
            return LinkState.LINKED;
          }

          // If already have 2 targets, don't show selectable for other characters
          if (linkStatus.targetIds.length >= 2) {
            return LinkState.NONE;
          }

          // This character is selectable as a target
          return LinkState.SELECTABLE;
        },
      }),
      {
        name: 'battle-store',
        version: 1, // Increment version due to structure change
      }
    ),
    {
      name: 'battle-store', // Name for devtools
      enabled: import.meta.env.DEV,
    }
  )
);
