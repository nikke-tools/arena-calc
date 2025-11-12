import styles from '@/components/CharacterCard.module.css';
import {
  useBurstPhaseImageWithCache,
  useCharacterImageWithCache,
  useElementImageWithCache,
  useWeaponImageWithCache,
} from '@/hooks/useImageWithCache';
import type { Character } from '@/models/types';
import { useBattleStore } from '@/stores/battleStore';
import { getLocalizedName } from '@/utils/i18n';
import { Box, Image, Stack } from '@mantine/core';
import { memo, useCallback, useRef, useState, type MouseEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { HexIcon } from './HexIcon';

interface CharacterCardProps {
  character: Character;
  selected?: boolean;
}

function CharacterCard({ character, selected = false }: CharacterCardProps) {
  const { i18n } = useTranslation();
  const cardRef = useRef<HTMLDivElement>(null);
  const [isPressed, setIsPressed] = useState(false);

  // Get all images with caching using our custom hooks
  const characterImage = useCharacterImageWithCache(character);
  const elementImage = useElementImageWithCache(character.element);
  const weaponImage = useWeaponImageWithCache(character.weaponType);
  const burstImage = useBurstPhaseImageWithCache(character.phase);

  // Get border color based on character rarity
  const getBorderColor = () => {
    switch (character.rarity) {
      case 'R':
        return '#4a90e2'; // Blue for R
      case 'SR':
        return '#9b59b6'; // Purple for SR
      case 'SSR':
        return '#f1c40f'; // Gold for SSR
      default:
        return '#ccc'; // Default gray
    }
  };

  const borderColor = getBorderColor();

  // Track last click time to prevent double clicks
  const lastClickTime = useRef<number>(0);
  const CLICK_DELAY = 200;

  const selectCharacter = useBattleStore(state => state.selectCharacter);

  const handleMouseDown = useCallback((e: MouseEvent) => {
    e.preventDefault();
    setIsPressed(true);
  }, []);

  const handleMouseUp = useCallback(
    (e: MouseEvent) => {
      e.preventDefault();
      if (isPressed) {
        setIsPressed(false);
        selectCharacter(character);
        const now = Date.now();
        if (now - lastClickTime.current > CLICK_DELAY) {
          lastClickTime.current = now;
        }
      }
    },
    [isPressed, selectCharacter, character]
  );

  const handleDoubleClick = useCallback((e: MouseEvent) => {
    e.preventDefault();
    return false;
  }, []);

  const handleContextMenu = useCallback((e: MouseEvent) => {
    e.preventDefault();
    return false;
  }, []);

  return (
    <Box
      w={64}
      h={64}
      p={0}
      pos="relative"
      style={{
        borderRadius: '5px',
        boxSizing: 'border-box',
        border: `2px solid ${borderColor}`,
      }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      className={`${styles.characterCard} ${isPressed ? styles.characterCardPressed : ''} ${selected ? styles.characterCardSelected : ''}`}
      ref={cardRef}
    >
      {characterImage ? (
        <Image
          src={characterImage}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center 20%',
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
      {/* Attribute icons */}
      <Stack
        gap="2px"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          zIndex: 10,
        }}
      >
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
      <HexIcon
        style={{
          position: 'absolute',
          bottom: 0,
          right: 0,
          zIndex: 10,
        }}
      >
        <Image
          src={elementImage}
          width={24}
          height={24}
          style={{
            objectFit: 'contain',
          }}
          draggable={false}
        />
      </HexIcon>
      {/* <PositionIndicator pos={posInfo?.position} selectedTeamType={posInfo?.teamType} /> */}
    </Box>
  );
}

// Use React.memo to optimize CharacterCard component and prevent unnecessary re-renders
// Note: We removed the custom comparison function to allow proper re-rendering
// when store data changes (like selectedTeamType for position indicators)
export const MemoizedCharacterCard = memo(CharacterCard);

// For backward compatibility, export MemoizedCharacterCard as CharacterCard
export { MemoizedCharacterCard as CharacterCard };
