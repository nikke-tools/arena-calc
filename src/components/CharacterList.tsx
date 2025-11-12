import { CharacterCard } from '@/components/CharacterCard';
import { useBreakpoints } from '@/hooks/useBreakpoints';
import type { Character } from '@/models/types';
import {
  BurstPhase,
  CharacterClass,
  CharacterRarity,
  Element,
  Manufacturer,
  WeaponType,
} from '@/models/types';
import { useBattleStore } from '@/stores/battleStore';
import {
  ActionIcon,
  Badge,
  Box,
  Button,
  Chip,
  CloseButton,
  Group,
  Input,
  Paper,
  Popover,
  ScrollArea,
  Stack,
  Text,
  useMantineColorScheme,
} from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import {
  IconBuilding,
  IconDotsVertical,
  IconEye,
  IconFlame,
  IconHexagon1,
  IconHexagon2,
  IconHexagon3,
  IconSearch,
  IconShield,
  IconStar,
  IconSword,
  IconX,
} from '@tabler/icons-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface CharacterListProps {
  characters: Character[];
}

// Helper function to determine if a character passes all filters
function characterMatchesFilters(
  character: Character,
  phaseFilter: number | null,
  elementFilter: Element | null,
  weaponFilter: string | null,
  classFilter: string | null,
  manufacturerFilter: string | null,
  rarityFilter: string | null,
  searchQuery: string,
  showHidden: boolean
): boolean {
  // Apply hidden filter - if showHidden is false, only show non-hidden characters
  if (!showHidden && character.rarelyUsed) {
    return false;
  }

  // Apply phase filter
  if (
    phaseFilter !== null &&
    character.phase !== phaseFilter &&
    character.phase !== BurstPhase.Phase0
  ) {
    return false;
  }

  // Apply element filter
  if (elementFilter !== null && character.element !== elementFilter) {
    return false;
  }

  // Apply weapon filter
  if (weaponFilter !== null && character.weaponType !== weaponFilter) {
    return false;
  }

  // Apply class filter
  if (classFilter !== null && character.characterClass !== classFilter) {
    return false;
  }

  // Apply manufacturer filter
  if (manufacturerFilter !== null && character.manufacturer !== manufacturerFilter) {
    return false;
  }

  // Apply rarity filter
  if (rarityFilter !== null && character.rarity !== rarityFilter) {
    return false;
  }

  // Apply search filter
  if (searchQuery) {
    const lowerCaseQuery = searchQuery.toLowerCase();
    const defaultNameMatch = character.name.en.toLowerCase().includes(lowerCaseQuery);

    // Check translations in other languages
    const translationMatches = Object.values(character.name).some(
      translation => translation && translation.toLowerCase().includes(lowerCaseQuery)
    );

    if (!defaultNameMatch && !translationMatches) {
      return false;
    }
  }

  return true;
}

// A filter options menu component for the popover
interface FilterOptionsProps {
  elementFilter: Element | null;
  weaponFilter: string | null;
  classFilter: string | null;
  manufacturerFilter: string | null;
  rarityFilter: string | null;
  toggleElement: (element: Element | null) => void;
  toggleWeapon: (weapon: string | null) => void;
  toggleClass: (charClass: string | null) => void;
  toggleManufacturer: (manufacturer: string | null) => void;
  toggleRarity: (rarity: string | null) => void;
  clearAllFilters: () => void;
}

function FilterOptions({
  elementFilter,
  weaponFilter,
  classFilter,
  manufacturerFilter,
  rarityFilter,
  toggleElement,
  toggleWeapon,
  toggleClass,
  toggleManufacturer,
  toggleRarity,
  clearAllFilters,
}: FilterOptionsProps) {
  const { t } = useTranslation();
  const { colorScheme } = useMantineColorScheme();
  const isDark = colorScheme === 'dark';
  const { isMobile } = useBreakpoints();

  // Common chip styles to avoid repetition
  const chipStyles = {
    label: {
      fontSize: isMobile ? '0.75rem' : '0.85rem',
      padding: isMobile ? '4px 8px' : '6px 12px',
    },
    iconWrapper: { display: 'none' },
    root: {
      height: isMobile ? '28px' : '32px',
      minHeight: isMobile ? '28px' : '32px',
      padding: 0,
    },
  };

  return (
    <Box p={isMobile ? 'sm' : 'md'}>
      <Stack gap={isMobile ? 'md' : 'lg'}>
        <Box>
          <Group mb="xs">
            <IconFlame
              size={18}
              style={{
                color: isDark ? 'var(--mantine-color-red-4)' : 'var(--mantine-color-red-6)',
              }}
            />
            <Text fw={600} size="sm" c="red">
              {t('filters.elements')}
            </Text>
          </Group>
          <Chip.Group
            value={elementFilter?.toString() || ''}
            onChange={value => toggleElement(value ? (Number(value) as Element) : null)}
          >
            <Group gap="xs" wrap="wrap">
              {Object.values(Element)
                .filter(v => typeof v === 'number')
                .map(element => (
                  <Chip
                    key={element}
                    value={element.toString()}
                    color={getElementColor(element)}
                    size={isMobile ? 'sm' : 'md'}
                    variant="filled"
                    styles={chipStyles}
                  >
                    <Group gap="xs">
                      <Box
                        style={{
                          width: 8,
                          height: 8,
                          borderRadius: '50%',
                          backgroundColor: getElementColor(element),
                        }}
                      />
                      {t(`elements.${element}`)}
                    </Group>
                  </Chip>
                ))}
            </Group>
          </Chip.Group>
        </Box>

        <Box>
          <Group mb="xs">
            <IconSword
              size={18}
              style={{
                color: isDark ? 'var(--mantine-color-blue-4)' : 'var(--mantine-color-blue-6)',
              }}
            />
            <Text fw={600} size="sm" c="blue">
              {t('filters.weapons')}
            </Text>
          </Group>
          <Chip.Group
            value={weaponFilter || ''}
            onChange={value =>
              toggleWeapon(Array.isArray(value) ? value[0] || null : value || null)
            }
          >
            <Group gap="xs" wrap="wrap">
              {Object.values(WeaponType).map(weapon => (
                <Chip
                  key={weapon}
                  value={weapon}
                  color="blue"
                  size={isMobile ? 'sm' : 'md'}
                  variant="filled"
                  styles={chipStyles}
                >
                  {t(`weaponTypes.${weapon}`)}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
        </Box>

        <Box>
          <Group mb="xs">
            <IconShield
              size={18}
              style={{
                color: isDark ? 'var(--mantine-color-green-4)' : 'var(--mantine-color-green-6)',
              }}
            />
            <Text fw={600} size="sm" c="green">
              {t('filters.classes')}
            </Text>
          </Group>
          <Chip.Group
            value={classFilter || ''}
            onChange={value => toggleClass(Array.isArray(value) ? value[0] || null : value || null)}
          >
            <Group gap="xs" wrap="wrap">
              {Object.values(CharacterClass).map(charClass => (
                <Chip
                  key={charClass}
                  value={charClass}
                  color="green"
                  size={isMobile ? 'sm' : 'md'}
                  variant="filled"
                  styles={chipStyles}
                >
                  {t(`characterClasses.${charClass}`)}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
        </Box>

        <Box>
          <Group mb="xs">
            <IconBuilding
              size={18}
              style={{
                color: isDark ? 'var(--mantine-color-violet-4)' : 'var(--mantine-color-violet-6)',
              }}
            />
            <Text fw={600} size="sm" c="violet">
              {t('filters.manufacturers')}
            </Text>
          </Group>
          <Chip.Group
            value={manufacturerFilter || ''}
            onChange={value =>
              toggleManufacturer(Array.isArray(value) ? value[0] || null : value || null)
            }
          >
            <Group gap="xs" wrap="wrap">
              {Object.values(Manufacturer).map(manufacturer => (
                <Chip
                  key={manufacturer}
                  value={manufacturer}
                  color="violet"
                  size={isMobile ? 'sm' : 'md'}
                  variant="filled"
                  styles={chipStyles}
                >
                  {t(`manufacturers.${manufacturer}`)}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
        </Box>

        <Box>
          <Group mb="xs">
            <IconStar
              size={18}
              style={{
                color: isDark ? 'var(--mantine-color-yellow-4)' : 'var(--mantine-color-yellow-6)',
              }}
            />
            <Text fw={600} size="sm" c="yellow">
              {t('filters.rarity')}
            </Text>
          </Group>
          <Chip.Group
            value={rarityFilter || ''}
            onChange={value =>
              toggleRarity(Array.isArray(value) ? value[0] || null : value || null)
            }
          >
            <Group gap="xs" wrap="wrap">
              {Object.values(CharacterRarity).map(rarity => (
                <Chip
                  key={rarity}
                  value={rarity}
                  color={rarity === 'SSR' ? 'yellow' : rarity === 'SR' ? 'violet' : 'blue'}
                  size={isMobile ? 'sm' : 'md'}
                  variant="filled"
                  styles={chipStyles}
                >
                  {rarity}
                </Chip>
              ))}
            </Group>
          </Chip.Group>
        </Box>

        {(elementFilter !== null ||
          weaponFilter !== null ||
          classFilter !== null ||
          manufacturerFilter !== null ||
          rarityFilter !== null) && (
          <Group justify="flex-end">
            <Button
              color="red"
              variant="light"
              onClick={clearAllFilters}
              leftSection={<IconX size={16} />}
              size="xs"
            >
              {t('filters.clearAll')}
            </Button>
          </Group>
        )}
      </Stack>
    </Box>
  );
}

export function CharacterList({ characters }: CharacterListProps) {
  const [phaseFilter, setPhaseFilter] = useState<number | null>(null);
  const [elementFilter, setElementFilter] = useState<Element | null>(null);
  const [weaponFilter, setWeaponFilter] = useState<string | null>(null);
  const [classFilter, setClassFilter] = useState<string | null>(null);
  const [manufacturerFilter, setManufacturerFilter] = useState<string | null>(null);
  const [rarityFilter, setRarityFilter] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch] = useDebouncedValue(searchInput, 300);
  const [showHidden, setShowHidden] = useState(false);

  // Responsive breakpoints
  const { isMobile } = useBreakpoints();

  // Generate character visibility map using memoization
  const characterVisibility = useMemo(() => {
    return characters.reduce(
      (acc, character) => {
        acc[character.id] = characterMatchesFilters(
          character,
          phaseFilter,
          elementFilter,
          weaponFilter,
          classFilter,
          manufacturerFilter,
          rarityFilter,
          debouncedSearch,
          showHidden
        );
        return acc;
      },
      {} as Record<string, boolean>
    );
  }, [
    characters,
    phaseFilter,
    elementFilter,
    weaponFilter,
    classFilter,
    manufacturerFilter,
    rarityFilter,
    debouncedSearch,
    showHidden,
  ]);

  // Count visible characters
  const visibleCharacterCount = useMemo(() => {
    return Object.values(characterVisibility).filter(visible => visible).length;
  }, [characterVisibility]);

  const { t } = useTranslation();

  const hasActiveFilters =
    elementFilter !== null ||
    weaponFilter !== null ||
    classFilter !== null ||
    manufacturerFilter !== null ||
    rarityFilter !== null ||
    phaseFilter !== null;

  // Toggle functions for filter items
  const toggleElement = useCallback((element: Element | null) => {
    setElementFilter(prev => (prev === element ? null : element));
  }, []);

  const toggleWeapon = useCallback((weapon: string | null) => {
    setWeaponFilter(prev => (prev === weapon ? null : weapon));
  }, []);

  const toggleClass = useCallback((charClass: string | null) => {
    setClassFilter(prev => (prev === charClass ? null : charClass));
  }, []);

  const toggleManufacturer = useCallback((manufacturer: string | null) => {
    setManufacturerFilter(prev => (prev === manufacturer ? null : manufacturer));
  }, []);

  // Rarity filter toggle function
  const toggleRarity = useCallback((rarity: string | null) => {
    setRarityFilter(prev => (prev === rarity ? null : rarity));
  }, []);

  // Phase filter toggle function
  const togglePhaseFilter = useCallback((phase: number) => {
    setPhaseFilter(prev => (prev === phase ? null : phase));
  }, []);

  // Clear all filters function
  const clearAllFilters = useCallback(() => {
    setPhaseFilter(null);
    setElementFilter(null);
    setWeaponFilter(null);
    setClassFilter(null);
    setManufacturerFilter(null);
    setRarityFilter(null);
  }, []);

  // Handle context menu to prevent right-click menu
  const handleContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    return false;
  }, []);

  // Track visible characters for rendering
  const visibleCharacters = useMemo(
    () => characters.filter(character => characterVisibility[character.id]),
    [characters, characterVisibility]
  );

  const selectedTeam = useBattleStore(state => state.getCurrentBattleTeam());
  const selectedCharacterIds = useMemo(() => {
    const selectedCharacterIds = new Set<string>();
    selectedTeam?.characters.forEach(character => {
      if (character) {
        selectedCharacterIds.add(character.id);
      }
    });
    return selectedCharacterIds;
  }, [selectedTeam]);

  return (
    <Paper
      p="md"
      radius="md"
      withBorder
      onContextMenu={handleContextMenu}
      style={{
        boxShadow: 'none',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack gap="md" mb="md">
        <Group align="center" gap="xs">
          {/* Display character count info */}
          <Text size="sm" c="dimmed" style={{ whiteSpace: 'nowrap' }}>
            {t('characterList.charactersCount', {
              visible: visibleCharacterCount,
              total: characters.length,
            })}
          </Text>

          <Input
            placeholder={t('characterList.searchPlaceholder')}
            leftSection={<IconSearch size={16} />}
            value={searchInput}
            onChange={e => setSearchInput(e.currentTarget.value)}
            style={{ flexGrow: 1 }}
          />

          <Group gap="xs">
            {/* Phase filter buttons - now toggleable */}
            <ActionIcon
              variant={phaseFilter === BurstPhase.Phase1 ? 'filled' : 'outline'}
              onClick={() => togglePhaseFilter(BurstPhase.Phase1)}
              size="lg"
            >
              <IconHexagon1 size={20} />
            </ActionIcon>

            <ActionIcon
              variant={phaseFilter === BurstPhase.Phase2 ? 'filled' : 'outline'}
              onClick={() => togglePhaseFilter(BurstPhase.Phase2)}
              size="lg"
            >
              <IconHexagon2 size={20} />
            </ActionIcon>

            <ActionIcon
              variant={phaseFilter === BurstPhase.Phase3 ? 'filled' : 'outline'}
              onClick={() => togglePhaseFilter(BurstPhase.Phase3)}
              size="lg"
            >
              <IconHexagon3 size={20} />
            </ActionIcon>

            {/* Show hidden characters toggle */}
            <ActionIcon
              variant={showHidden ? 'filled' : 'outline'}
              onClick={() => setShowHidden(prev => !prev)}
              size="lg"
              title={
                showHidden ? t('characterList.hideRarelyUsed') : t('characterList.showRarelyUsed')
              }
            >
              <IconEye size={20} />
            </ActionIcon>

            {/* Filter menu */}
            <Popover
              position={isMobile ? 'bottom' : 'bottom-end'}
              withArrow={!isMobile}
              shadow="md"
              offset={5}
            >
              <Popover.Target>
                <ActionIcon size="lg" variant={hasActiveFilters ? 'filled' : 'outline'}>
                  <IconDotsVertical size={18} />
                </ActionIcon>
              </Popover.Target>

              <Popover.Dropdown
                style={{
                  maxWidth: isMobile ? 'calc(100vw - 20px)' : '450px',
                  width: isMobile ? 'calc(100vw - 20px)' : '450px',
                  padding: 0,
                }}
              >
                <FilterOptions
                  elementFilter={elementFilter}
                  weaponFilter={weaponFilter}
                  classFilter={classFilter}
                  manufacturerFilter={manufacturerFilter}
                  toggleElement={toggleElement}
                  toggleWeapon={toggleWeapon}
                  toggleClass={toggleClass}
                  toggleManufacturer={toggleManufacturer}
                  toggleRarity={toggleRarity}
                  rarityFilter={rarityFilter}
                  clearAllFilters={clearAllFilters}
                />
              </Popover.Dropdown>
            </Popover>
          </Group>
        </Group>

        {/* Display active filter badges */}
        {hasActiveFilters && (
          <Group mt={5}>
            {phaseFilter !== null && (
              <Badge
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setPhaseFilter(null)} />
                }
              >
                {t('filters.phase')} {phaseFilter}
              </Badge>
            )}

            {elementFilter && (
              <Badge
                key={elementFilter}
                color={getElementColor(elementFilter)}
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setElementFilter(null)} />
                }
              >
                {t(`elements.${elementFilter}`)}
              </Badge>
            )}

            {weaponFilter && (
              <Badge
                key={weaponFilter}
                color="blue"
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setWeaponFilter(null)} />
                }
              >
                {t(`weaponTypes.${weaponFilter}`)}
              </Badge>
            )}

            {classFilter && (
              <Badge
                key={classFilter}
                color="green"
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setClassFilter(null)} />
                }
              >
                {t(`characterClasses.${classFilter}`)}
              </Badge>
            )}

            {manufacturerFilter && (
              <Badge
                key={manufacturerFilter}
                color="violet"
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setManufacturerFilter(null)} />
                }
              >
                {t(`manufacturers.${manufacturerFilter}`)}
              </Badge>
            )}

            {rarityFilter && (
              <Badge
                key={rarityFilter}
                color={
                  rarityFilter === 'SSR' ? 'yellow' : rarityFilter === 'SR' ? 'violet' : 'blue'
                }
                rightSection={
                  <CloseButton variant="transparent" onClick={() => setRarityFilter(null)} />
                }
              >
                {rarityFilter}
              </Badge>
            )}
          </Group>
        )}
      </Stack>

      <Box style={{ flex: 1 }}>
        <ScrollArea type="auto">
          {visibleCharacterCount === 0 ? (
            <Text c="dimmed" ta="center" py="xl" w="100%">
              {t('filters.noCharacters')}
            </Text>
          ) : (
            <Box
              className="character-list"
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(auto-fill, minmax(${64}px, 1fr))`,
                gridColumnGap: '4px',
                gridRowGap: '10px',
                justifyContent: 'space-evenly',
              }}
            >
              {visibleCharacters.map(character => (
                <CharacterCard
                  key={character.id}
                  character={character}
                  selected={selectedCharacterIds.has(character.id)}
                />
              ))}
            </Box>
          )}
        </ScrollArea>
      </Box>
    </Paper>
  );
}

// Helper function to get color for element chips
function getElementColor(element: Element): string {
  switch (element) {
    case Element.Fire:
      return 'red';
    case Element.Water:
      return 'blue';
    case Element.Wind:
      return 'green';
    case Element.Electric:
      return 'purple';
    case Element.Iron:
      return '#f99322';
    default:
      throw new Error(`Unknown element: ${element}`);
  }
}
