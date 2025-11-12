import type { ServerRegion } from '@/models/types';
import type { CharacterConfig } from '@/simulation/chargeSpeedCalculator.ts';
import { getDefaultCharacterConfig } from '@/simulation/chargeSpeedCalculator.ts';
import { useServerRegionStore } from '@/stores/serverRegionStore';
import { useCallback, useMemo } from 'react';
import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

// Default character configuration
export const DEFAULT_CHARACTER_CONFIG: CharacterConfig = getDefaultCharacterConfig();

// Team type definition
export type TeamType = 'attack' | 'defense';

// Configuration state structure: {serverRegion: {teamType: {characterId: config}}}
interface CharacterConfigState {
  configs: Record<ServerRegion, Record<TeamType, Record<string, CharacterConfig>>>;
}

// Store actions
interface CharacterConfigActions {
  getCharacterConfig: (teamType: TeamType, characterId: string) => CharacterConfig;
  setCharacterConfig: (teamType: TeamType, characterId: string, config: CharacterConfig) => void;
  resetCharacterConfig: (teamType: TeamType, characterId: string) => void;
  clearTeamConfigs: (teamType: TeamType) => void;
  clearServerConfigs: () => void;
  clearAllConfigs: () => void;
  toggleScarletCounterAttack: (teamType: TeamType, characterId: string) => void;
}

// Main store
export const useCharacterConfigStore = create<CharacterConfigState & CharacterConfigActions>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial state
        configs: {
          global: { attack: {}, defense: {} },
          china: { attack: {}, defense: {} },
        },

        // Get character configuration with fallback to default
        getCharacterConfig: (teamType, characterId) => {
          const { configs } = get();
          const serverRegion = useServerRegionStore.getState().region;
          return configs[serverRegion]?.[teamType]?.[characterId] || DEFAULT_CHARACTER_CONFIG;
        },

        // Set character configuration
        setCharacterConfig: (teamType, characterId, config) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            configs: {
              ...state.configs,
              [serverRegion]: {
                ...state.configs[serverRegion],
                [teamType]: {
                  ...state.configs[serverRegion]?.[teamType],
                  [characterId]: config,
                },
              },
            },
          }));
        },

        // Reset character configuration to default
        resetCharacterConfig: (teamType, characterId) => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => {
            const newConfigs = { ...state.configs };

            // Remove character config if it exists
            if (newConfigs[serverRegion]?.[teamType]?.[characterId]) {
              delete newConfigs[serverRegion][teamType][characterId];
            }

            return { configs: newConfigs };
          });
        },

        // Clear all configurations for a specific team in current server
        clearTeamConfigs: teamType => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            configs: {
              ...state.configs,
              [serverRegion]: {
                ...state.configs[serverRegion],
                [teamType]: {},
              },
            },
          }));
        },

        // Clear all configurations for current server
        clearServerConfigs: () => {
          const serverRegion = useServerRegionStore.getState().region;
          set(state => ({
            configs: {
              ...state.configs,
              [serverRegion]: { attack: {}, defense: {} },
            },
          }));
        },

        // Clear all configurations
        clearAllConfigs: () => {
          set(() => ({
            configs: {
              global: { attack: {}, defense: {} },
              china: { attack: {}, defense: {} },
            },
          }));
        },

        // Toggle Scarlet's counter attack setting for specific character
        toggleScarletCounterAttack: (teamType, characterId) => {
          const { getCharacterConfig, setCharacterConfig } = get();
          const currentConfig = getCharacterConfig(teamType, characterId);
          const newConfig = {
            ...currentConfig,
            scarletCounterAttackEnabled: !(currentConfig.scarletCounterAttackEnabled ?? true),
          };
          setCharacterConfig(teamType, characterId, newConfig);
        },
      }),
      {
        name: 'character-config-store',
        version: 2, // Increment version due to scarletCounterAttackEnabled addition
        migrate: (persistedState: unknown, version: number) => {
          // Migration from v1 to v2: add scarletCounterAttackEnabled to existing configs
          if (version === 1) {
            const state = persistedState as CharacterConfigState;
            const migratedConfigs = {} as Record<
              ServerRegion,
              Record<TeamType, Record<string, CharacterConfig>>
            >;

            // Iterate through all server regions
            Object.entries(state.configs).forEach(([region, regionConfigs]) => {
              migratedConfigs[region as ServerRegion] = {} as Record<
                TeamType,
                Record<string, CharacterConfig>
              >;

              // Iterate through all team types
              Object.entries(regionConfigs).forEach(([teamType, teamConfigs]) => {
                migratedConfigs[region as ServerRegion][teamType as TeamType] = {};

                // Iterate through all character configs and add missing field
                Object.entries(teamConfigs).forEach(([characterId, config]) => {
                  migratedConfigs[region as ServerRegion][teamType as TeamType][characterId] = {
                    ...config,
                    // Add default value for scarletCounterAttackEnabled only for character ID 014 (Scarlet)
                    ...(characterId === '014' && {
                      scarletCounterAttackEnabled: config.scarletCounterAttackEnabled ?? true,
                    }),
                  };
                });
              });
            });

            return { configs: migratedConfigs };
          }

          return persistedState as CharacterConfigState;
        },
      }
    ),
    {
      name: 'character-config-store',
      enabled: import.meta.env.DEV,
    }
  )
);

// Convenience hook for specific character configuration
export const useCharacterConfig = (teamType: TeamType, characterId: string) => {
  // Get the current config with a stable selector
  const config = useCharacterConfigStore(
    useCallback(state => state.getCharacterConfig(teamType, characterId), [teamType, characterId])
  );

  // Get the setter functions with stable selectors
  const setConfig = useCharacterConfigStore(useCallback(state => state.setCharacterConfig, []));

  const resetConfig = useCharacterConfigStore(useCallback(state => state.resetCharacterConfig, []));

  // Memoize the wrapped functions to avoid creating new functions on every render
  const memoizedSetConfig = useCallback(
    (newConfig: CharacterConfig) => setConfig(teamType, characterId, newConfig),
    [setConfig, teamType, characterId]
  );

  const memoizedResetConfig = useCallback(
    () => resetConfig(teamType, characterId),
    [resetConfig, teamType, characterId]
  );

  // Return a memoized object to prevent infinite re-renders
  return useMemo(
    () => ({
      config,
      setConfig: memoizedSetConfig,
      resetConfig: memoizedResetConfig,
    }),
    [config, memoizedSetConfig, memoizedResetConfig]
  );
};
