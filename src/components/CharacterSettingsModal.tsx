import { WeaponType, type Character } from '@/models/types';
import {
  calculateTotalChargeSpeedFromConfig,
  getCurrentFrames,
  getFrameReduction,
  type AdjutantSpeedValue,
  type CharacterConfig,
  type QuantumEfficiencyValue,
  type SpeedValue,
} from '@/simulation/chargeSpeedCalculator.ts';
import { useCharacterConfig } from '@/stores/characterConfigStore';
import { getLocalizedName } from '@/utils/i18n.ts';
import { Button, Flex, Modal, Select, Stack, Text, Title } from '@mantine/core';
import { IconChevronDown } from '@tabler/icons-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

// Available speed options for equipment (0 as default, then the progression values)
const SPEED_OPTIONS = [
  { value: '0', label: '0%' },
  { value: '1.98', label: '1.98%' },
  { value: '2.28', label: '2.28%' },
  { value: '2.57', label: '2.57%' },
  { value: '2.86', label: '2.86%' },
  { value: '3.16', label: '3.16%' },
  { value: '3.45', label: '3.45%' },
  { value: '3.75', label: '3.75%' },
  { value: '4.04', label: '4.04%' },
  { value: '4.33', label: '4.33%' },
  { value: '4.63', label: '4.63%' },
  { value: '4.92', label: '4.92%' },
  { value: '5.21', label: '5.21%' },
  { value: '5.51', label: '5.51%' },
  { value: '5.80', label: '5.80%' },
  { value: '6.09', label: '6.09%' },
] as const;

const CUBE_SPEED_OPTIONS = [
  { value: '1.06', label: '1.06%' },
  { value: '1.59', label: '1.59%' },
  { value: '2.12', label: '2.12%' },
] as const;

const EFFICIENCY_OPTIONS = [
  { value: '2.33', label: '2.33%' },
  { value: '3.5', label: '3.5%' },
  { value: '4.66', label: '4.66%' },
] as const;

// Define cube type options function to use translations

interface CharacterSettingsModalProps {
  character: Character;
  teamType: 'attack' | 'defense';
  opened: boolean;
  onClose: () => void;
}
// Characters that should be excluded from charge speed settings
const EXCLUDED_CHARGE_SPEED_IDS = [
  '002', // Scarlet Black Shadow
  '003', // Cinderella
  '159', // Raven
  '051', // A2
  '118', // Yan
  '101', // Yuni
  '131', // N102
  '123', // Pascal
];

export function CharacterSettingsModal({
  character,
  teamType,
  opened,
  onClose,
}: CharacterSettingsModalProps) {
  const { t, i18n } = useTranslation();

  // Use the new store hook for team-specific configurations
  const { config: characterConfig, setConfig } = useCharacterConfig(teamType, character.id);

  // Check if character has charge speed (RL and SR only, excluding specific characters)
  const hasChargeSpeed = useMemo(() => {
    // Exclude specific characters even if they are RL or SR
    if (EXCLUDED_CHARGE_SPEED_IDS.includes(character.id)) {
      return false;
    }

    return (
      character.weaponType === WeaponType.RocketLauncher ||
      character.weaponType === WeaponType.SniperRifle
    );
  }, [character.weaponType, character.id]);

  // Local state for form editing
  const [localConfig, setLocalConfig] = useState<CharacterConfig>(characterConfig);

  // Sync local state with store when config changes
  useEffect(() => {
    setLocalConfig(characterConfig);
  }, [characterConfig, character.id, teamType]);

  // Calculate total charge speed with memoization for performance
  const totalChargeSpeed = useMemo(() => {
    return calculateTotalChargeSpeedFromConfig(localConfig);
  }, [localConfig]);

  // Calculate frame reduction information
  const frameReduction = useMemo(() => {
    return getFrameReduction(totalChargeSpeed);
  }, [totalChargeSpeed]);

  const currentFrames = useMemo(() => {
    return getCurrentFrames(totalChargeSpeed);
  }, [totalChargeSpeed]);

  // Handle individual speed changes
  const handleSpeedChange = useCallback(
    (field: 'speed1' | 'speed2' | 'speed3' | 'speed4', value: string | null) => {
      if (!value) return;
      setLocalConfig(prev => ({
        ...prev,
        [field]: value as SpeedValue,
      }));
    },
    []
  );

  // Handle cube type change
  const handleCubeTypeChange = useCallback((newType: string | null) => {
    if (!newType) return;

    if (newType === 'none') {
      setLocalConfig(prev => ({
        ...prev,
        cube: { cubeType: 'none', cubeValue: '0' },
      }));
    } else if (newType === 'adjutant') {
      setLocalConfig(prev => ({
        ...prev,
        cube: { cubeType: 'adjutant', cubeValue: '2.12' }, // Default to highest value
      }));
    } else if (newType === 'quantum') {
      setLocalConfig(prev => ({
        ...prev,
        cube: { cubeType: 'quantum', cubeValue: '4.66' }, // Default to highest value
      }));
    }
  }, []);

  // Handle cube value change
  const handleCubeValueChange = useCallback(
    (value: string | null) => {
      if (!value || localConfig.cube.cubeType === 'none') return;

      if (localConfig.cube.cubeType === 'adjutant') {
        setLocalConfig(prev => ({
          ...prev,
          cube: { cubeType: 'adjutant', cubeValue: value as AdjutantSpeedValue },
        }));
      } else if (localConfig.cube.cubeType === 'quantum') {
        setLocalConfig(prev => ({
          ...prev,
          cube: { cubeType: 'quantum', cubeValue: value as QuantumEfficiencyValue },
        }));
      }
    },
    [localConfig.cube.cubeType]
  );

  // Save configuration to store
  const saveConfig = useCallback(() => {
    setConfig(localConfig);
    onClose();
  }, [localConfig, setConfig, onClose]);

  // Reset to default values (only updates local state, not store)
  const resetConfigToDefault = useCallback(() => {
    // Create a default configuration instead of calling resetConfig()
    setLocalConfig({
      speed1: '0',
      speed2: '0',
      speed3: '0',
      speed4: '0',
      cube: { cubeType: 'none', cubeValue: '0' },
    });
    // Don't update the store until save is clicked
  }, []);

  return (
    <Modal
      opened={opened}
      onClose={onClose}
      title={`${t('characterSettings.title')} - ${getLocalizedName(character, i18n.language)}`}
      size="md"
      centered
      padding="sm"
      styles={{
        content: {
          userSelect: 'none',
        },
      }}
    >
      <Stack gap="sm">
        {/* Charge speed section - only for RL and SR */}
        {hasChargeSpeed && (
          <>
            <Title order={3}>{t('characterSettings.equipments')}</Title>
            <Stack gap="xs">
              <Flex gap="xs">
                <Select
                  label={t('characterSettings.chargeSpeed', { index: 1 })}
                  value={localConfig.speed1}
                  onChange={value => handleSpeedChange('speed1', value)}
                  data={SPEED_OPTIONS}
                  searchable
                  rightSection={<IconChevronDown size={14} />}
                  style={{ flex: 1 }}
                  size="xs"
                />
                <Select
                  label={t('characterSettings.chargeSpeed', { index: 2 })}
                  value={localConfig.speed2}
                  onChange={value => handleSpeedChange('speed2', value)}
                  data={SPEED_OPTIONS}
                  searchable
                  rightSection={<IconChevronDown size={14} />}
                  style={{ flex: 1 }}
                  size="xs"
                />
              </Flex>
              <Flex gap="xs">
                <Select
                  label={t('characterSettings.chargeSpeed', { index: 3 })}
                  value={localConfig.speed3}
                  onChange={value => handleSpeedChange('speed3', value)}
                  data={SPEED_OPTIONS}
                  searchable
                  rightSection={<IconChevronDown size={14} />}
                  style={{ flex: 1 }}
                  size="xs"
                />
                <Select
                  label={t('characterSettings.chargeSpeed', { index: 4 })}
                  value={localConfig.speed4}
                  onChange={value => handleSpeedChange('speed4', value)}
                  data={SPEED_OPTIONS}
                  searchable
                  rightSection={<IconChevronDown size={14} />}
                  style={{ flex: 1 }}
                  size="xs"
                />
              </Flex>
            </Stack>
          </>
        )}

        {/* Cube section */}
        <>
          <Title order={3}>{t('cube.title')}</Title>
          <Flex gap="xs" mb="xs">
            <Select
              label={t('cube.type')}
              value={localConfig.cube.cubeType}
              onChange={handleCubeTypeChange}
              data={
                hasChargeSpeed
                  ? [
                      { value: 'none', label: t('cube.none') },
                      { value: 'adjutant', label: t('cube.adjutant') },
                      { value: 'quantum', label: t('cube.quantum') },
                    ]
                  : [
                      { value: 'none', label: t('cube.none') },
                      { value: 'quantum', label: t('cube.quantum') },
                    ]
              }
              searchable
              rightSection={<IconChevronDown size={14} />}
              style={{ flex: 1, marginBottom: '10px' }}
              size="xs"
            />
            <Select
              label={t('cube.value')}
              value={localConfig.cube.cubeValue}
              onChange={handleCubeValueChange}
              data={
                localConfig.cube.cubeType === 'adjutant' ? CUBE_SPEED_OPTIONS : EFFICIENCY_OPTIONS
              }
              disabled={localConfig.cube.cubeType === 'none'}
              searchable
              rightSection={<IconChevronDown size={14} />}
              style={{ flex: 1 }}
              size="xs"
            />
          </Flex>
        </>

        {/* Total speed display - only show for RL and SR that have charge speed */}
        {hasChargeSpeed && (
          <Stack gap="xs" align="center">
            <Text size="md" fw={700} c="blue">
              {t('characterSettings.totalChargeSpeed')}: {totalChargeSpeed}%
            </Text>
            <Flex gap="md" justify="center">
              <Text size="xs" c="green">
                {t('characterSettings.frameReduction')}: {frameReduction}
              </Text>
              <Text size="xs" c="orange">
                {t('characterSettings.currentFrames')}: {currentFrames}
              </Text>
            </Flex>
          </Stack>
        )}

        {/* Action buttons */}
        <Flex justify="flex-end" gap="xs" m="0">
          <Button onClick={resetConfigToDefault} size="xs">
            {t('common.reset')}
          </Button>
          <Button onClick={onClose} size="xs">
            {t('common.cancel')}
          </Button>
          <Button onClick={saveConfig} size="xs">
            {t('common.save')}
          </Button>
        </Flex>
      </Stack>
    </Modal>
  );
}
