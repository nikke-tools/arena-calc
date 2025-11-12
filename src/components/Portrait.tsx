import { CharacterSettingsModal } from '@/components/CharacterSettingsModal';
import { HexIcon } from '@/components/HexIcon';
import {
  useBurstPhaseImageWithCache,
  useCharacterImageWithCache,
  useCubeImageWithCache,
  useElementImageWithCache,
  useWeaponImageWithCache,
} from '@/hooks/useImageWithCache';
import type { Character } from '@/models/types';
import { LinkState, WeaponType } from '@/models/types';
import { calculateTotalChargeSpeedFromConfig } from '@/simulation/chargeSpeedCalculator.ts';
import { useBattleStore } from '@/stores/battleStore';
import { useCharacterConfigStore } from '@/stores/characterConfigStore';
import { useServerRegionStore } from '@/stores/serverRegionStore';
import { getLocalizedName } from '@/utils/i18n';
import { Box, Image, Stack, useMantineTheme } from '@mantine/core';
import { IconLink, IconPlus, IconSettings, IconSwords, IconUnlink } from '@tabler/icons-react';
import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';

interface PortraitProps {
  character: Character;
  teamType: 'attack' | 'defense';
  battleId: string;
  index: number;
  hasLinkSkill?: boolean;
}

export function Portrait({ character, teamType, battleId, index, hasLinkSkill }: PortraitProps) {
  const { i18n } = useTranslation();
  const theme = useMantineTheme();
  const cardRef = useRef<HTMLDivElement>(null);
  const [settingsOpened, setSettingsOpened] = useState(false);
  const getCharacterConfig = useCharacterConfigStore(state => state.getCharacterConfig);

  // Get battle store actions and state
  const {
    getCharacterLinkState,
    startLinkSelection,
    selectLinkTarget,
    cancelLinkSelection,
    breakLink,
  } = useBattleStore();

  // Get toggleScarletCounterAttack method from character config store
  const toggleScarletCounterAttack = useCharacterConfigStore(
    state => state.toggleScarletCounterAttack
  );

  // Get link state for this character
  const linkState = battleId
    ? getCharacterLinkState(battleId, teamType, character.id)
    : LinkState.NONE;

  // ESC key listener for canceling link selection
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && linkState === LinkState.CASTING && battleId) {
        cancelLinkSelection(battleId, teamType);
      }
    };

    if (linkState === LinkState.CASTING) {
      document.addEventListener('keydown', handleKeyPress);
      return () => document.removeEventListener('keydown', handleKeyPress);
    }
  }, [linkState, cancelLinkSelection, battleId, teamType]);

  // Get the character image with caching using our custom hook
  const characterImage = useCharacterImageWithCache(character);
  const elementImage = useElementImageWithCache(character.element);
  const weaponImage = useWeaponImageWithCache(character.weaponType);
  const burstImage = useBurstPhaseImageWithCache(character.phase);

  // Get character configuration if we have team context
  const config = getCharacterConfig(teamType, character.id);
  const cubeImage = useCubeImageWithCache(config.cube.cubeType);

  // Get current Scarlet counter attack state (only for character 014) - reactive to store changes
  const scarletCounterAttackEnabled = useCharacterConfigStore(state =>
    teamType
      ? (state.getCharacterConfig(teamType, character.id).scarletCounterAttackEnabled ?? true)
      : true
  );

  // Calculate charge speed if we have team context
  const chargeSpeed = teamType
    ? calculateTotalChargeSpeedFromConfig(getCharacterConfig(teamType, character.id))
    : 0;

  // Only show settings button if we have team context
  const showSettings = teamType !== undefined;

  // Check if character supports charge speed (RL and SR only)
  const supportsChargeSpeed =
    character.weaponType === WeaponType.RocketLauncher ||
    character.weaponType === WeaponType.SniperRifle;

  const { removeCharacter, setTeamType } = useBattleStore();

  const handleClick = useCallback(() => {
    if (!battleId) return;
    removeCharacter(battleId, index, teamType);
    setTeamType(teamType);
  }, [battleId, index, teamType, removeCharacter, setTeamType]);

  // Handle link button clicks
  const handleLinkClick = (e: MouseEvent) => {
    if (!battleId) return;

    e.stopPropagation();

    // Get current link status from store to check if this is the caster
    const { battleStates } = useBattleStore.getState();
    const serverRegion = useServerRegionStore.getState().region;
    const battle = battleStates[serverRegion].find(b => b.id === battleId);
    if (!battle) return;

    const team = teamType === 'attack' ? battle.attackTeam : battle.defenseTeam;
    const isCaster = team.linkStatus?.casterId === character.id;

    switch (linkState) {
      case LinkState.NONE:
      case LinkState.CASTING:
        if (linkState === LinkState.CASTING) {
          // Cancel link selection if clicking caster again
          cancelLinkSelection(battleId, teamType);
        } else if (hasLinkSkill) {
          // Start link selection
          startLinkSelection(battleId, teamType, character.id);
        }
        break;
      case LinkState.SELECTABLE:
        // Select this character as target
        selectLinkTarget(battleId, teamType, character.id);
        break;
      case LinkState.LINKED:
        if (isCaster) {
          // Only caster can break the entire link
          breakLink(battleId, teamType);
        } else {
          // Target characters can only remove themselves from the link
          selectLinkTarget(battleId, teamType, character.id);
        }
        break;
    }
  };

  // Handle Scarlet counter attack toggle click
  const handleScarletToggleClick = (e: MouseEvent) => {
    if (!teamType) return;

    e.stopPropagation();
    toggleScarletCounterAttack(teamType, character.id);
  };

  // Get link button icon and color based on state
  const getLinkButtonProps = () => {
    const stroke = 3;
    switch (linkState) {
      case LinkState.CASTING:
        return {
          icon: <IconLink size={14} stroke={stroke} color="white" />,
          color: theme.colors.blue[6],
        };
      case LinkState.SELECTABLE:
        return {
          icon: <IconPlus size={14} stroke={stroke} color="white" />,
          color: theme.colors.yellow[6],
        };
      case LinkState.LINKED:
        return {
          icon: <IconUnlink size={14} stroke={stroke} color="white" />,
          color: theme.colors.red[6],
        };
      default:
        return {
          icon: <IconLink size={14} stroke={stroke} color="white" />,
          color: theme.colors.gray[6],
        };
    }
  };

  const linkButtonProps = getLinkButtonProps();
  const showLinkButton = hasLinkSkill || linkState !== LinkState.NONE;

  return (
    <Box
      p={0}
      w="100%"
      h="100%"
      style={{
        position: 'relative',
        cursor: 'pointer',
      }}
      onClick={settingsOpened ? undefined : handleClick}
      onPointerDown={settingsOpened ? e => e.stopPropagation() : undefined}
      onMouseDown={settingsOpened ? e => e.stopPropagation() : undefined}
      onTouchStart={settingsOpened ? e => e.stopPropagation() : undefined}
      ref={cardRef}
    >
      {characterImage ? (
        <Image
          src={characterImage}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%', // Only show top portion (portrait)
          }}
          alt={getLocalizedName(character, i18n.language)}
          draggable={false}
        />
      ) : (
        // Display a placeholder or loading state when image is null
        <Box
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: '#2C2E33',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        />
      )}

      {/* Left side - Weapon and Burst icons in vertical stack */}
      <Stack
        gap={1}
        style={{
          position: 'absolute',
          top: 0,
          left: 2,
          transform: 'translate(-25%, -15%)',
          zIndex: 10,
        }}
      >
        {/* Weapon icon */}
        <HexIcon>
          <Image
            src={weaponImage}
            width={20}
            height={20}
            style={{
              objectFit: 'contain',
            }}
            alt={character.weaponType}
            draggable={false}
          />
        </HexIcon>

        {/* Burst phase icon */}
        <HexIcon>
          <Image
            src={burstImage}
            width={12}
            height={12}
            style={{
              objectFit: 'contain',
            }}
            alt={`Phase ${character.phase}`}
            draggable={false}
          />
        </HexIcon>
      </Stack>

      {/* Top center - Link button */}
      {showLinkButton && (
        <HexIcon
          backgroundColor={linkButtonProps.color}
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            transform: 'translate(-50%, -25%)',
            zIndex: 10,
          }}
          onClick={handleLinkClick}
        >
          {linkButtonProps.icon}
        </HexIcon>
      )}

      {/* Top right - Settings button - only show when we have team context */}
      {showSettings && (
        <HexIcon
          backgroundColor={theme.colors[theme.primaryColor][6]}
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            transform: 'translate(15%, -25%)',
            zIndex: 10,
          }}
          onClick={e => {
            e.stopPropagation();
            setSettingsOpened(true);
          }}
        >
          <IconSettings size={18} stroke={2} color="white" />
        </HexIcon>
      )}

      {/* Right side - Charge Speed display - show below settings button for RL and SR weapons */}
      {teamType && showSettings && supportsChargeSpeed && chargeSpeed > 0 && (
        <Box
          style={{
            position: 'absolute',
            top: 20,
            right: 0,
            transform: 'translate(15%, 0%)',
            zIndex: 10,
            backgroundColor: 'rgba(0, 0, 0, 0.5)',
            color: 'white',
            borderRadius: '3px',
            fontSize: '8px',
            fontWeight: 'bold',
            minWidth: '20px',
            textAlign: 'center',
          }}
        >
          {chargeSpeed}%
        </Box>
      )}

      {/* Bottom left - Cube icon with overlaid value display */}
      {teamType && config && config.cube.cubeType !== 'none' && cubeImage && (
        <Box
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            transform: 'translate(-30%, 30%)',
            zIndex: 10,
            width: '26px',
            height: '26px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Cube icon */}
          <Image
            src={cubeImage}
            style={{
              objectFit: 'contain',
              position: 'absolute',
              top: 0,
              left: 0,
              zIndex: 10,
            }}
            alt={config.cube.cubeType}
            draggable={false}
          />

          {/* Cube value display - centered on cube icon */}
          <Box
            style={{
              position: 'absolute',
              backgroundColor: 'rgba(0, 0, 0, 0)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '8px',
              fontWeight: 'bold',
              color:
                config.cube.cubeType === 'quantum'
                  ? 'black'
                  : config.cube.cubeType === 'adjutant'
                    ? 'white'
                    : 'black',
              zIndex: 11,
              boxSizing: 'border-box',
              margin: 0,
              padding: 0,
            }}
          >
            {config.cube.cubeValue}%
          </Box>
        </Box>
      )}

      {/* Bottom center - Scarlet counter attack toggle (014 only) */}
      {character.id === '014' && teamType && (
        <HexIcon
          backgroundColor={scarletCounterAttackEnabled ? theme.colors.red[6] : theme.colors.gray[6]}
          style={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translate(-50%, 31%)',
            zIndex: 10,
          }}
          onClick={handleScarletToggleClick}
        >
          <IconSwords size={14} stroke={2} color="white" />
        </HexIcon>
      )}

      {/* Bottom right - Element icon */}
      <Box
        w={20}
        h={20}
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          transform: 'translate(10%, 20%)',
          zIndex: 10,
          objectFit: 'contain',
        }}
        draggable={false}
      >
        <Image src={elementImage} draggable={false} />
      </Box>

      {/* Character settings modal - always render when team context exists, controlled by opened prop */}
      {teamType && (
        <CharacterSettingsModal
          character={character}
          teamType={teamType}
          opened={settingsOpened}
          onClose={() => setSettingsOpened(false)}
        />
      )}
    </Box>
  );
}
