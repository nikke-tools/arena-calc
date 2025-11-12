import { useChartTheme } from '@/hooks/useChartTheme';
import { WeaponType, type BattleState, type Team } from '@/models/types';
import {
  assignBurstPhases,
  calculateCharacterChargeEvents,
  calculateLinkChargeEvents,
  calculateScarletHitChargeEvents,
  getSkillEvents,
  Position,
  Side,
} from '@/simulation';
import type { ChargeEvent, SkillEvent } from '@/simulation/types';
import { useCharacterConfigStore } from '@/stores/characterConfigStore';
import { getLocalizedCharacterName } from '@/utils/i18n';
import { Box, Popover, Stack, Text } from '@mantine/core';
import type { CartesianMarkerProps } from '@nivo/core';
import { ResponsiveLine, type LineSeries } from '@nivo/line';
import { type ScaleLinearSpec } from '@nivo/scales';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface TeamChargeTimelineProps {
  battle: BattleState;
  displayMode?: 'seconds' | 'frames';
  maxFrames?: number;
  minInterval?: number;
}

interface ChargePoint {
  x: number | string;
  y: number;
  label?: string;
  charge?: number;
  cumulativeCharge?: number;
  characterCumulativeCharge?: number;
  frame: number;
  targetPositions: Array<{ position: Position; hitCount: number }>;
  isFirst100?: boolean;
  // Add attack statistics for total charge series
  attackStats?: Array<{
    targetPosition: Position;
    attackers: Array<{ characterName: string; hitCount: number }>;
  }>;
}

type CharacterSeries = LineSeries & {
  color: string;
  type: 'character' | 'link' | 'total' | 'total-skill' | 'keyPoints' | 'rosannaHit';
  teamType: 'attack' | 'defense';
};

interface TeamSeriesResult {
  totalChargePoints: ChargePoint[];
  linkChargePoints: ChargePoint[];
  scarletHitChargePoints: ChargePoint[];
  skillEvents: { event: SkillEvent; y: number }[];
  characterSeries: CharacterSeries[];
  chargeFullFrame: number;
  endFrame: number;
  displayFrameSet: Set<number>;
  yLayout: {
    totalY: number;
    linkY: number | null;
    scarletHitY: number | null;
    charactersStartY: number;
    nextY: number;
  };
}

const KEY_POINTS = [
  { frame: 76, label: '1RL' },
  { frame: 96, label: 'Rosanna' },
  { frame: 152, label: '2RL' },

  // { frame: 168, label: '5SG' },
  // { frame: 210, label: '6SG' },

  { frame: 196, label: 'Stun' },

  { frame: 228, label: '3RL' },

  // { frame: 252, label: '7SG' },
  // { frame: 294, label: '8SG' },

  { frame: 304, label: '4RL' },

  // { frame: 336, label: '9SG' },
  // { frame: 378, label: '10SG' },

  { frame: 380, label: '5RL' },

  // { frame: 376, label: '' },

  { frame: 456, label: '6RL' },
];

export function BattleChargeTimeline({
  battle,
  displayMode = 'seconds',
  maxFrames = 597,
  minInterval = 2,
}: TeamChargeTimelineProps) {
  const { i18n, t } = useTranslation();
  const getCharacterConfig = useCharacterConfigStore(state => state.getCharacterConfig);
  const configStoreState = useCharacterConfigStore(state => state.configs);
  const { colors, theme, characterColors } = useChartTheme();
  const timeUnit = displayMode === 'seconds' ? 'S' : 'F';

  // Pre-calculate translation strings to avoid re-renders
  const totalChargeLabel = t('chargeTimeline.totalCharge');

  const convertTime = useCallback(
    (frames: number) => (displayMode === 'seconds' ? frames / 60 : frames),
    [displayMode]
  );

  // Get all character configs to ensure re-calculation when configs change
  const allCharacterConfigs = useMemo(() => {
    const configs = new Map();
    [battle.attackTeam, battle.defenseTeam].forEach(team => {
      team.characters.forEach(character => {
        if (!character) return;
        const config = getCharacterConfig(team.teamType, character.id);
        configs.set(`${team.teamType}-${character.id}`, config);
      });
    });
    return configs;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [battle, getCharacterConfig, configStoreState]);

  // Reusable function to calculate all series for a single team
  const calculateTeamSeries = useCallback(
    (team: Team, enemyTeam: Team, startY: number): TeamSeriesResult => {
      const teamCharacterEvents = new Map<number, ChargeEvent[]>();
      const allCharacterChargeEvents: ChargeEvent[] = [];
      const displayFrameSet = new Set<number>();

      // Calculate character charge events
      team.characters.forEach((character, index) => {
        if (!character) return;

        const config = allCharacterConfigs.get(`${team.teamType}-${character.id}`);
        if (!config) return;

        const position = index as Position;
        const side = team.teamType === 'attack' ? Side.Attacker : Side.Defender;
        const events = calculateCharacterChargeEvents(character, config, maxFrames, position, side);

        if (events && events.length > 0) {
          teamCharacterEvents.set(index, events);
          allCharacterChargeEvents.push(...events);
        }
      });
      allCharacterChargeEvents.sort((a, b) => a.frame - b.frame);

      // Calculate enemy charge events for both link and Rosanna hit calculations
      const enemyChargeEvents: ChargeEvent[] = [];
      enemyTeam.characters.forEach((character, index) => {
        if (!character) return;
        const config = getCharacterConfig(enemyTeam.teamType, character.id);
        const position = index as Position;
        const side = enemyTeam.teamType === 'attack' ? Side.Attacker : Side.Defender;
        const events = calculateCharacterChargeEvents(character, config, maxFrames, position, side);
        if (events && events.length > 0) {
          enemyChargeEvents.push(...events);
        }
      });

      // Calculate link charge events
      const linkChargeEvents: ChargeEvent[] = [];
      if (team.linkStatus && team.linkStatus.casterId) {
        const config = getCharacterConfig(team.teamType, team.linkStatus.casterId);
        const chargeEfficiency =
          config.cube.cubeType === 'quantum' ? parseFloat(config.cube.cubeValue) : 0;
        const quantumMultiplier = 1 + chargeEfficiency / 100;
        linkChargeEvents.push(
          ...calculateLinkChargeEvents(team, quantumMultiplier, enemyChargeEvents)
        );
      }

      // Calculate character 014 hit charge events
      const char014 = team.characters.find(char => char?.id === '014');
      const scarletEnabled = char014
        ? (allCharacterConfigs.get(`${team.teamType}-014`)?.scarletCounterAttackEnabled ?? true)
        : true;
      const scarletHitChargeEvents: ChargeEvent[] = calculateScarletHitChargeEvents(
        team,
        enemyChargeEvents,
        scarletEnabled
      );

      // Calculate Y positions
      let currentY = startY;
      const totalY = currentY++;
      const linkY = linkChargeEvents.length > 0 ? currentY++ : null;
      const scarletHitY = scarletHitChargeEvents.length > 0 ? currentY++ : null;
      const charactersStartY = currentY;
      const characterCount = team.characters.filter(char => char !== null).length;
      const nextY = currentY + characterCount;

      // Calculate all charge events for total charge
      const allChargeEvents = new Map<number, number>();
      [...allCharacterChargeEvents, ...linkChargeEvents, ...scarletHitChargeEvents].forEach(
        event => {
          if (event) {
            const existing = allChargeEvents.get(event.frame) || 0;
            allChargeEvents.set(event.frame, existing + event.charge);
          }
        }
      );

      // Pre-calculate attack statistics
      const attackStatsAtFrame = new Map<
        number,
        Array<{
          targetPosition: Position;
          attackers: Array<{ characterName: string; hitCount: number }>;
        }>
      >();

      const cumulativeAttackStats = new Map<Position, Map<Position, number>>();
      const sortedChargeEvents = [...allCharacterChargeEvents].sort((a, b) => a.frame - b.frame);

      sortedChargeEvents.forEach(event => {
        event.targetPositions.forEach(target => {
          if (!cumulativeAttackStats.has(target.position)) {
            cumulativeAttackStats.set(target.position, new Map());
          }
          const targetAttackers = cumulativeAttackStats.get(target.position)!;
          const existing = targetAttackers.get(event.sourcePosition) || 0;
          targetAttackers.set(event.sourcePosition, existing + target.hitCount);
        });

        const currentStats = Array.from(cumulativeAttackStats.entries()).map(
          ([targetPos, attackers]) => ({
            targetPosition: targetPos,
            attackers: Array.from(attackers.entries()).map(([attackerPos, hitCount]) => {
              const attackerCharacter = team.characters[attackerPos];
              return {
                characterName: attackerCharacter
                  ? getLocalizedCharacterName(attackerCharacter.name, i18n.language)
                  : `P${attackerPos + 1}`,
                hitCount,
              };
            }),
          })
        );

        attackStatsAtFrame.set(event.frame, currentStats);
      });

      const sortedStatsFrames = Array.from(attackStatsAtFrame.keys()).sort((a, b) => a - b);
      const getAttackStatsForFrame = (frame: number) => {
        let left = 0;
        let right = sortedStatsFrames.length - 1;
        let latestFrame = -1;

        while (left <= right) {
          const mid = Math.floor((left + right) / 2);
          if (sortedStatsFrames[mid] <= frame) {
            latestFrame = sortedStatsFrames[mid];
            left = mid + 1;
          } else {
            right = mid - 1;
          }
        }

        return latestFrame >= 0 ? attackStatsAtFrame.get(latestFrame) || [] : [];
      };

      // Calculate cumulative charges and total charge data
      const sortedFrames = Array.from(allChargeEvents.keys()).sort((a, b) => a - b);
      const cumulativeCharges = new Map<number, number>();
      let cumulativeCharge = 0;
      sortedFrames.forEach(frame => {
        cumulativeCharge = Number(
          (cumulativeCharge + (allChargeEvents.get(frame) || 0)).toFixed(3)
        );
        cumulativeCharges.set(frame, cumulativeCharge);
      });

      let first100Found = false;
      let chargeFullFrame = maxFrames;
      const totalChargePoints: ChargePoint[] = [];

      // Use all frames with charge events for total charge calculation
      let skillEvents: { event: SkillEvent; y: number }[] = [];
      sortedFrames.forEach(frame => {
        const currentCharge = cumulativeCharges.get(frame) || 0;
        const isFirst100 = !first100Found && currentCharge >= 100;
        if (isFirst100) {
          first100Found = true;
          chargeFullFrame = frame;
        }

        if (frame <= chargeFullFrame) {
          totalChargePoints.push({
            x: convertTime(frame),
            y: totalY,
            cumulativeCharge: currentCharge,
            frame,
            targetPositions: [],
            isFirst100,
            attackStats: getAttackStatsForFrame(frame),
          });
        }
        if (isFirst100) {
          const phaseCharacters = assignBurstPhases(team);
          if (phaseCharacters) {
            const _skillEvents = getSkillEvents(frame, phaseCharacters, maxFrames, i18n.language);
            if (_skillEvents) {
              skillEvents = _skillEvents.map(event => ({
                event,
                y: totalY,
              }));
              _skillEvents.forEach(event => {
                displayFrameSet.add(event.frame);
              });
            }
          }
        }
      });

      // Collect display frames for individual character series
      allCharacterChargeEvents.forEach(event => {
        const character = team.characters[event.sourcePosition];
        if (!character) return;

        if (
          character.weaponType !== WeaponType.RocketLauncher &&
          character.weaponType !== WeaponType.SniperRifle
        ) {
          // Apply minInterval filtering for non-RL/SR weapons
          const teamEvents = teamCharacterEvents.get(event.sourcePosition) || [];
          let lastFrame = -Infinity;
          teamEvents.forEach(e => {
            if (e.frame - lastFrame >= minInterval) {
              lastFrame = e.frame;
              displayFrameSet.add(e.frame);
            }
          });
        } else {
          displayFrameSet.add(event.frame);
        }
      });

      linkChargeEvents.forEach(event => displayFrameSet.add(event.frame));
      scarletHitChargeEvents.forEach(event => displayFrameSet.add(event.frame));

      // Create character series
      const characterSeries: CharacterSeries[] = [];
      let characterYIndex = 0;

      team.characters.forEach((character, index) => {
        if (!character) return;
        const events = teamCharacterEvents.get(index);
        if (!events || events.length === 0) return;

        // Calculate cumulative charge based on ALL events
        const cumulativeChargeMap = new Map<number, number>();
        let totalCumulativeCharge = 0;
        events.forEach(event => {
          totalCumulativeCharge = Number((totalCumulativeCharge + event.charge).toFixed(4));
          cumulativeChargeMap.set(event.frame, totalCumulativeCharge);
        });

        let displayEvents = events;
        if (
          character.weaponType !== WeaponType.RocketLauncher &&
          character.weaponType !== WeaponType.SniperRifle
        ) {
          let lastFrame = -Infinity;
          displayEvents = events.filter(event => {
            if (event.frame - lastFrame >= minInterval) {
              lastFrame = event.frame;
              return true;
            }
            return false;
          });
        }

        // Create display data with correct cumulative charge
        const characterData: ChargePoint[] = displayEvents.map(event => {
          return {
            x: convertTime(event.frame),
            y: charactersStartY + (characterCount - 1 - characterYIndex),
            charge: event.charge,
            characterCumulativeCharge: cumulativeChargeMap.get(event.frame) || 0,
            frame: event.frame,
            targetPositions: event.targetPositions,
          };
        });

        if (characterData.length > 0) {
          const characterKeys = Object.keys(colors.character) as Array<
            keyof typeof colors.character
          >;
          const characterName = getLocalizedCharacterName(character.name, i18n.language);
          const teamPrefix =
            team.teamType === 'attack'
              ? t('chargeTimeline.attackTeam')
              : t('chargeTimeline.defenseTeam');
          characterSeries.push({
            id: `${teamPrefix} - ${characterName}`,
            data: characterData,
            color: characterColors[characterYIndex % characterKeys.length],
            type: 'character',
            teamType: team.teamType,
          });
          characterYIndex++;
        }
      });

      // Create link charge series
      const linkChargePoints: ChargePoint[] = [];
      if (linkChargeEvents.length > 0 && linkY !== null) {
        let linkCumulativeCharge = 0;
        linkChargeEvents
          .filter(event => event.frame <= chargeFullFrame)
          .forEach(event => {
            linkCumulativeCharge = Number((linkCumulativeCharge + event.charge).toFixed(3));
            linkChargePoints.push({
              x: convertTime(event.frame),
              y: linkY,
              charge: event.charge,
              characterCumulativeCharge: linkCumulativeCharge,
              frame: event.frame,
              targetPositions: event.targetPositions,
            });
          });
      }

      // Create character 014 hit charge series
      const scarletHitChargePoints: ChargePoint[] = [];
      if (scarletHitChargeEvents.length > 0 && scarletHitY !== null) {
        let scarletHitCumulativeCharge = 0;
        scarletHitChargeEvents
          .filter(event => event.frame <= chargeFullFrame)
          .forEach(event => {
            scarletHitCumulativeCharge = Number(
              (scarletHitCumulativeCharge + event.charge).toFixed(3)
            );
            scarletHitChargePoints.push({
              x: convertTime(event.frame),
              y: scarletHitY,
              charge: event.charge,
              characterCumulativeCharge: scarletHitCumulativeCharge,
              frame: event.frame,
              targetPositions: event.targetPositions,
            });
          });
      }

      return {
        totalChargePoints,
        linkChargePoints,
        scarletHitChargePoints: scarletHitChargePoints,
        skillEvents,
        characterSeries,
        chargeFullFrame,
        endFrame:
          skillEvents.length > 0
            ? skillEvents[skillEvents.length - 1].event.frame
            : chargeFullFrame,
        displayFrameSet,
        yLayout: {
          totalY,
          linkY,
          scarletHitY: scarletHitY,
          charactersStartY,
          nextY,
        },
      };
    },
    [
      t,
      allCharacterConfigs,
      getCharacterConfig,
      maxFrames,
      minInterval,
      convertTime,
      i18n.language,
      characterColors,
      colors,
    ]
  );

  // Calculate charge timeline data for both teams
  const chartData = useMemo(() => {
    // Calculate attack team series (starts from y=1)
    const attackResult = calculateTeamSeries(battle.attackTeam, battle.defenseTeam, 1);

    // Check if attack team has actual data
    const hasAttackData =
      attackResult.totalChargePoints.length > 0 ||
      attackResult.characterSeries.length > 0 ||
      attackResult.linkChargePoints.length > 0;

    // Calculate defense team series once with proper Y positioning
    let defenseStartY: number;
    if (!hasAttackData) {
      // If no attack data, defense starts from y=1
      defenseStartY = 1;
    } else {
      // If attack has data, defense starts after attack with separator space
      defenseStartY = attackResult.yLayout.nextY + 1;
    }

    const defenseResult = calculateTeamSeries(battle.defenseTeam, battle.attackTeam, defenseStartY);

    // Check if defense team has actual data
    const hasDefenseData =
      defenseResult.totalChargePoints.length > 0 ||
      defenseResult.characterSeries.length > 0 ||
      defenseResult.linkChargePoints.length > 0;

    // Find global charge full frame
    const allFrames = [...attackResult.displayFrameSet, ...defenseResult.displayFrameSet];
    const minChargeFrame = allFrames.length > 0 ? Math.min(...allFrames) : 40;

    // Determine charge full frame from both teams
    const maxChargeFullFrame = Math.max(
      attackResult.chargeFullFrame,
      defenseResult.chargeFullFrame
    );

    // Calculate maxY for teams (existing logic)
    const teamsMaxY = hasDefenseData ? defenseResult.yLayout.nextY : attackResult.yLayout.nextY;

    // Key Point Y position is teams maxY + 1
    const keyPointY = teamsMaxY;

    // Final maxY includes key point
    const maxY = keyPointY + 1;

    // Create all series
    const allSeries: CharacterSeries[] = [];

    // Add Key Point series
    const keyPointsData: ChargePoint[] = KEY_POINTS.filter(
      point => point.frame <= maxChargeFullFrame
    ).map(point => ({
      x: convertTime(point.frame),
      y: keyPointY,
      type: 'keyPoints',
      frame: point.frame,
      targetPositions: [],
    }));

    if (keyPointsData.length > 0) {
      allSeries.push({
        id: t('skillTimeline.keyPoints'),
        data: keyPointsData,
        color: '#F3BD65', // Gold color for key points
        type: 'total', // Use existing type
        teamType: 'attack', // Use existing team type
      });
    }

    // Attack team total charge
    if (attackResult.totalChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.attackTeam')} - ${totalChargeLabel}`,
        data: attackResult.totalChargePoints.filter(point => point.frame <= maxChargeFullFrame),
        color: '#2196F3',
        type: 'total',
        teamType: 'attack',
      });
    }
    if (attackResult.skillEvents.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.attackTeamSkill')}`,
        data: attackResult.skillEvents.map(event => ({
          x: convertTime(event.event.frame),
          y: event.y,
          label: event.event.characterName,
        })),
        color: '#2196F3',
        type: 'total-skill',
        teamType: 'attack',
      });
    }

    // Attack team link charge
    if (attackResult.linkChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.attackTeam')} - ${t('chargeTimeline.linkCharge')}`,
        data: attackResult.linkChargePoints.filter(point => point.frame <= maxChargeFullFrame),
        color: '#FF6B6B',
        type: 'link',
        teamType: 'attack',
      });
    }

    // Attack team character 014 hit charge
    if (attackResult.scarletHitChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.attackTeam')} - ${t('chargeTimeline.scarletCounterAttackCharge')}`,
        data: attackResult.scarletHitChargePoints.filter(
          point => point.frame <= maxChargeFullFrame
        ),
        color: '#9C27B0',
        type: 'rosannaHit',
        teamType: 'attack',
      });
    }

    // Attack team characters
    allSeries.push(
      ...attackResult.characterSeries.map(series => ({
        ...series,
        data:
          series.type === 'total-skill'
            ? series.data
            : series.data.filter(point => (point as ChargePoint).frame <= maxChargeFullFrame),
      }))
    );

    // Defense team total charge
    if (defenseResult.totalChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.defenseTeam')} - ${totalChargeLabel}`,
        data: defenseResult.totalChargePoints.filter(point => point.frame <= maxChargeFullFrame),
        color: '#f44336',
        type: 'total',
        teamType: 'defense',
      });
    }

    if (defenseResult.skillEvents.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.defenseTeamSkill')}`,
        data: defenseResult.skillEvents.map(event => ({
          x: convertTime(event.event.frame),
          y: event.y,
          label: event.event.characterName,
        })),
        color: '#f44336',
        type: 'total-skill',
        teamType: 'defense',
      });
    }

    // Defense team link charge
    if (defenseResult.linkChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.defenseTeam')} - ${t('chargeTimeline.linkCharge')}`,
        data: defenseResult.linkChargePoints.filter(point => point.frame <= maxChargeFullFrame),
        color: '#FF6B6B',
        type: 'link',
        teamType: 'defense',
      });
    }

    // Defense team character 014 hit charge
    if (defenseResult.scarletHitChargePoints.length > 0) {
      allSeries.push({
        id: `${t('chargeTimeline.defenseTeam')} - ${t('chargeTimeline.scarletCounterAttackCharge')}`,
        data: defenseResult.scarletHitChargePoints.filter(
          point => point.frame <= maxChargeFullFrame
        ),
        color: '#9C27B0',
        type: 'rosannaHit',
        teamType: 'defense',
      });
    }

    // Defense team characters
    allSeries.push(
      ...defenseResult.characterSeries.map(series => ({
        ...series,
        data: series.data.filter(
          point =>
            (point as ChargePoint).frame <= maxChargeFullFrame || series.type === 'total-skill'
        ),
      }))
    );

    // Calculate Y-axis configuration - include all Y positions even if no data after filtering
    const allYPositions = allSeries.flatMap(series =>
      series.data.map(point => (point as ChargePoint).y)
    );

    // Add reserved Y positions for link and scarlet hit charges even if filtered out
    const reservedYPositions: number[] = [];
    if (hasAttackData) {
      if (attackResult.yLayout.linkY !== null) {
        reservedYPositions.push(attackResult.yLayout.linkY);
      }
      if (attackResult.yLayout.scarletHitY !== null) {
        reservedYPositions.push(attackResult.yLayout.scarletHitY);
      }
    }
    if (hasDefenseData) {
      if (defenseResult.yLayout.linkY !== null) {
        reservedYPositions.push(defenseResult.yLayout.linkY);
      }
      if (defenseResult.yLayout.scarletHitY !== null) {
        reservedYPositions.push(defenseResult.yLayout.scarletHitY);
      }
    }

    const tickValues = [...new Set([...allYPositions, ...reservedYPositions])].sort(
      (a, b) => a - b
    );

    return {
      series: allSeries.filter(s => s.data && s.data.length > 0),
      chargeFullFrames: [
        { teamType: 'attack', frame: attackResult.chargeFullFrame },
        { teamType: 'defense', frame: defenseResult.chargeFullFrame },
      ],
      // maxChargeFullFrame,
      maxEndFrame: Math.max(attackResult.endFrame, defenseResult.endFrame),
      minChargeFrame,
      maxY,
      tickValues,
      attackResult,
      defenseResult,
      hasAttackData,
      hasDefenseData,
      keyPointY,
    };
  }, [battle, calculateTeamSeries, totalChargeLabel, t, convertTime]);

  // Y-axis labels
  const yAxisLabels = useMemo(() => {
    const labels = new Map();

    // Add Key Point label
    labels.set(chartData.keyPointY, t('skillTimeline.keyPoints'));

    // Attack team labels (only if attack team has data)
    if (chartData.hasAttackData) {
      if (chartData.attackResult.totalChargePoints.length > 0) {
        labels.set(
          chartData.attackResult.yLayout.totalY,
          `${t('chargeTimeline.attackTeam')} - ${totalChargeLabel}`
        );
      }
      // Always show link charge label if linkY is assigned, even if no data after filtering
      if (chartData.attackResult.yLayout.linkY !== null) {
        labels.set(
          chartData.attackResult.yLayout.linkY,
          `${t('chargeTimeline.attackTeam')} - ${t('chargeTimeline.linkCharge')}`
        );
      }
      // Always show scarlet hit charge label if scarletHitY is assigned, even if no data after filtering
      if (chartData.attackResult.yLayout.scarletHitY !== null) {
        labels.set(
          chartData.attackResult.yLayout.scarletHitY,
          `${t('chargeTimeline.attackTeam')} - ${t('chargeTimeline.scarletCounterAttackCharge')}`
        );
      }

      let attackCharacterYIndex = 0;
      battle.attackTeam.characters.forEach(character => {
        if (!character) return;
        const characterCount = battle.attackTeam.characters.filter(char => char !== null).length;
        labels.set(
          chartData.attackResult.yLayout.charactersStartY +
            (characterCount - 1 - attackCharacterYIndex),
          getLocalizedCharacterName(character.name, i18n.language)
        );
        attackCharacterYIndex++;
      });
    }

    // Defense team labels (only if defense team has data)
    if (chartData.hasDefenseData) {
      if (chartData.defenseResult.totalChargePoints.length > 0) {
        labels.set(
          chartData.defenseResult.yLayout.totalY,
          `${t('chargeTimeline.defenseTeam')} - ${totalChargeLabel}`
        );
      }
      // Always show link charge label if linkY is assigned, even if no data after filtering
      if (chartData.defenseResult.yLayout.linkY !== null) {
        labels.set(
          chartData.defenseResult.yLayout.linkY,
          `${t('chargeTimeline.defenseTeam')} - ${t('chargeTimeline.linkCharge')}`
        );
      }
      // Always show scarlet hit charge label if scarletHitY is assigned, even if no data after filtering
      if (chartData.defenseResult.yLayout.scarletHitY !== null) {
        labels.set(
          chartData.defenseResult.yLayout.scarletHitY,
          `${t('chargeTimeline.defenseTeam')} - ${t('chargeTimeline.scarletCounterAttackCharge')}`
        );
      }

      let defenseCharacterYIndex = 0;
      battle.defenseTeam.characters.forEach(character => {
        if (!character) return;
        const characterCount = battle.defenseTeam.characters.filter(char => char !== null).length;
        labels.set(
          chartData.defenseResult.yLayout.charactersStartY +
            (characterCount - 1 - defenseCharacterYIndex),
          getLocalizedCharacterName(character.name, i18n.language)
        );
        defenseCharacterYIndex++;
      });
    }

    return labels;
  }, [battle, chartData, i18n.language, totalChargeLabel, t]);

  const allMarkers = useMemo(() => {
    const markers: Array<CartesianMarkerProps> = [];

    if (
      chartData.chargeFullFrames.length === 2 &&
      chartData.chargeFullFrames[0].frame === chartData.chargeFullFrames[1].frame
    ) {
      markers.push({
        axis: 'x',
        value: convertTime(chartData.chargeFullFrames[0].frame),
        lineStyle: {
          stroke: colors.special.sameChargeFull,
          strokeWidth: 2,
        },
      });
    } else {
      chartData.chargeFullFrames.forEach(frame => {
        markers.push({
          axis: 'x',
          value: convertTime(frame.frame),
          lineStyle: {
            stroke:
              frame.teamType === 'attack'
                ? colors.special.attackChargeFull
                : colors.special.defenseChargeFull,
            strokeWidth: 2,
          },
        });
      });
    }

    // Add horizontal separator between attack and defense teams only if both teams have data
    if (chartData.hasAttackData && chartData.hasDefenseData) {
      const separatorY = chartData.attackResult.yLayout.nextY;
      markers.push({
        axis: 'y',
        value: separatorY,

        lineStyle: {
          stroke: '#00FFFF',
          strokeWidth: 2,
          strokeDasharray: '5,5',
        },
        textStyle: {
          fill: colors.ui.text,
        },
      });
    }

    // Add Key Point markers
    KEY_POINTS.forEach(point => {
      if (point.frame <= chartData.maxEndFrame) {
        markers.push({
          axis: 'x',
          value: convertTime(point.frame),
          lineStyle: {
            stroke: point.label === 'Stun' ? '#FF4444' : '#F3BD65',
            strokeWidth: 2,
            strokeDasharray: '3,3',
          },
          legend: point.label,
          legendPosition: 'top' as const,
          textStyle: {
            fill: colors.ui.text,
            fontSize: 13,
            fontWeight: 'bold',
            fontFamily:
              '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
          },
        });
      }
    });

    return markers;
  }, [chartData, convertTime, colors]);

  return (
    <Box h={450}>
      <ResponsiveLine
        data={chartData.series}
        margin={{ top: 20, right: 20, bottom: 50, left: 120 }}
        xScale={{
          type: 'linear',
          min: convertTime(chartData.minChargeFrame),
          max: convertTime(chartData.maxEndFrame),
        }}
        yScale={
          {
            min: 0,
            max: chartData.maxY - 1,
            type: 'linear',
          } as ScaleLinearSpec
        }
        axisBottom={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          legend: t('chargeTimeline.time') + ` (${timeUnit})`,
          legendOffset: 36,
          legendPosition: 'middle',
        }}
        axisLeft={{
          tickSize: 5,
          tickPadding: 5,
          tickRotation: 0,
          tickValues: chartData.tickValues,
          format: (value: number) => yAxisLabels.get(value) || '',
        }}
        gridYValues={[...chartData.tickValues, 0]}
        colors={({ color }) => color}
        pointSize={8}
        pointColor={({ series, point }) => {
          const data = point.data as unknown as ChargePoint;
          if (data.isFirst100) {
            return series.teamType === 'attack'
              ? colors.special.attackChargeFull
              : colors.special.defenseChargeFull;
          }
          return series.color;
        }}
        markers={allMarkers}
        pointLabel={point => {
          const data = point.data as unknown as ChargePoint;
          const chargeValue = data.charge?.toFixed(4) || data.cumulativeCharge?.toFixed(4);
          return `${data.frame}f: ${chargeValue}`;
        }}
        pointLabelYOffset={-12}
        enableGridX={true}
        enableGridY={true}
        gridXValues={10}
        useMesh={true}
        legends={[]}
        theme={theme}
        tooltip={({ point }) => {
          const data = point.data as unknown as ChargePoint;
          const series = chartData.series.find(s => s.id === point.seriesId) as CharacterSeries;
          const isTotal = series?.type === 'total';
          const isTotalSkill = series?.type === 'total-skill';
          const isKeyPoint = series?.id === t('skillTimeline.keyPoints');
          const chargeValue = isTotal
            ? Number(data.cumulativeCharge).toFixed(4)
            : Number(data.charge).toFixed(4);
          const timeValue = displayMode === 'seconds' ? Number(data.x).toFixed(3) : data.x;

          // For Key Point, find the corresponding key point label
          let keyPointLabel = '';
          if (isKeyPoint) {
            const keyPoint = KEY_POINTS.find(point => convertTime(point.frame) === data.x);
            keyPointLabel = keyPoint
              ? t(`skillTimeline.keyPointsLabels.${keyPoint.label}`) || keyPoint.label
              : '';
          }

          return (
            <Popover
              opened={true}
              withinPortal={true}
              offset={4}
              transitionProps={{ duration: 150, transition: 'fade' }}
              middlewares={{ flip: true, shift: true }}
            >
              <Popover.Target>
                <div
                  style={{
                    width: '15px',
                    height: '15px',
                    position: 'absolute',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              </Popover.Target>
              <Popover.Dropdown style={{ pointerEvents: 'none' }}>
                <Stack gap={2}>
                  <Text fw={500} style={{ color: point.seriesColor }}>
                    {point.seriesId}
                  </Text>
                  {isTotalSkill && <Text size="sm">{data.label}</Text>}
                  <Text size="sm">
                    {t('chargeTimeline.time')}: {timeValue} {timeUnit}
                  </Text>
                  {isKeyPoint ? (
                    <Text size="sm" fw={500}>
                      {keyPointLabel}
                    </Text>
                  ) : !isTotalSkill ? (
                    <Text size="sm">
                      {isTotal ? totalChargeLabel : t('chargeTimeline.charge')}: {chargeValue}
                    </Text>
                  ) : null}
                  {!isTotal && !isKeyPoint && data.characterCumulativeCharge !== undefined && (
                    <Text size="sm">
                      {t('chargeTimeline.cumulativeCharge', 'Cumulative Charge')}:{' '}
                      {data.characterCumulativeCharge.toFixed(4)}
                    </Text>
                  )}
                  {!isTotal &&
                    !isKeyPoint &&
                    data.targetPositions &&
                    data.targetPositions.length > 0 && (
                      <Text size="sm">
                        {t('chargeTimeline.targets')}:{' '}
                        {data.targetPositions
                          .map(target => `P${target.position + 1} (${target.hitCount} hits)`)
                          .join(', ')}
                      </Text>
                    )}
                  {isTotal && !isKeyPoint && data.attackStats && data.attackStats.length > 0 && (
                    <>
                      {data.attackStats.map((stat, index) => {
                        const totalHits = stat.attackers.reduce(
                          (sum, attacker) => sum + attacker.hitCount,
                          0
                        );
                        return (
                          <Text key={index} size="sm">
                            P{stat.targetPosition + 1} ({totalHits}) :{' '}
                            {stat.attackers
                              .map(
                                attacker => `${attacker.characterName} (${attacker.hitCount} hits)`
                              )
                              .join(', ')}
                          </Text>
                        );
                      })}
                    </>
                  )}
                </Stack>
              </Popover.Dropdown>
            </Popover>
          );
        }}
      />
    </Box>
  );
}
