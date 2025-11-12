import { useChartTheme } from '@/hooks/useChartTheme';
import { type BattleState } from '@/models/types';
import { calculateBattleSkillTiming } from '@/simulation';
import { useCharacterConfigStore } from '@/stores/characterConfigStore';
import { Box, Popover, Stack, Text } from '@mantine/core';
import { ResponsiveLine } from '@nivo/line';
import { useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

interface SkillTimelineProps {
  battle: BattleState;
  displayMode?: 'seconds' | 'frames';
}

interface ChartPoint {
  x: number;
  y: number;
  label: string;
  type: 'keypoint' | 'skill' | 'charge' | 'duration';
}

interface ChartSeries {
  id: string;
  color: string;
  data: ChartPoint[];
  description?: string;
}

interface SkillEventForTimeline {
  frame: number;
  skillIndex: number;
  characterId: string;
  characterName: string;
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

export function SkillTimeline({ battle, displayMode = 'seconds' }: SkillTimelineProps) {
  const { t, i18n } = useTranslation();
  const getCharacterConfig = useCharacterConfigStore(state => state.getCharacterConfig);
  // Subscribe to configs to trigger re-render when character configs change
  const configs = useCharacterConfigStore(state => state.configs);
  const themeColors = useChartTheme();
  const fps = 60;
  const convertTime = useCallback(
    (frames: number) => (displayMode === 'seconds' ? frames / fps : frames),
    [displayMode]
  );
  const maxFrames = 597;
  const maxSeconds = maxFrames / fps;
  const maxTime = displayMode === 'seconds' ? maxSeconds : maxFrames;
  const timeUnit = displayMode === 'seconds' ? 'S' : 'F';

  const totalYAxisHeight = 7; // Each team takes 3 ticks, top 1 tick for key points

  // Helper function to add duration events for 031's skill (phase 2)
  const addDurationEventsFor031 = useCallback(
    (event: SkillEventForTimeline, baseY: number, durationSeriesData: ChartPoint[]) => {
      if (event.characterId === '031' && event.skillIndex === 1) {
        const skillDurationFrames = 3 * fps; // 3 seconds in frames
        durationSeriesData.push(
          {
            x: convertTime(event.frame),
            y: baseY + 1,
            label: t('skillTimeline.noahStart'),
            type: 'duration',
          },
          {
            x: convertTime(event.frame + skillDurationFrames),
            y: baseY + 1,
            label: t('skillTimeline.noahEnd'),
            type: 'duration',
          }
        );
      }
    },
    [convertTime, t]
  );

  const data = useMemo(
    () => {
      const series: ChartSeries[] = [];

      // Key points series
      const keyPointsData: ChartSeries = {
        id: t('skillTimeline.keyPoints'),
        color: themeColors.keyPointColor,
        data: KEY_POINTS.filter(point => convertTime(point.frame) <= maxTime).map(point => ({
          x: convertTime(point.frame),
          y: totalYAxisHeight,
          label: t(`skillTimeline.keyPointsLabels.${point.label}`),
          type: 'keypoint',
        })),
      };
      if (keyPointsData.data.length > 0) {
        series.push(keyPointsData);
      }

      // Calculate battle skill timing
      const { attack: attackSkillEvents, defense: defenseSkillEvents } = calculateBattleSkillTiming(
        battle,
        maxFrames,
        i18n.language,
        getCharacterConfig
      );

      // Process attack team (teamIndex 0)
      if (attackSkillEvents) {
        const baseY = totalYAxisHeight - 2 * 3; // Attack team position (bottom)
        const attackSeriesData: ChartPoint[] = [];
        const durationSeriesData: ChartPoint[] = [];

        // Attack charge full event
        const attackChargeFullFrame = attackSkillEvents[0]?.frame - 26;
        if (attackChargeFullFrame && attackChargeFullFrame > 0) {
          attackSeriesData.push({
            x: convertTime(attackChargeFullFrame),
            y: baseY + 2,
            label: t('skillTimeline.chargeFull'),
            type: 'charge',
          });
        }

        // Attack skill events
        attackSkillEvents.forEach(event => {
          attackSeriesData.push({
            x: convertTime(event.frame),
            y: baseY + 2,
            label: event.characterName,
            type: 'skill',
          });

          // Check for 031's skill duration
          addDurationEventsFor031(event, baseY, durationSeriesData);
        });

        // Add attack team series
        if (attackSeriesData.length > 0) {
          series.push({
            id: t('skillTimeline.attackTeam'),
            color: themeColors.teamColors[0],
            data: attackSeriesData.sort((a, b) => a.x - b.x),
          });
        }

        // Add attack duration series
        if (durationSeriesData.length > 0) {
          series.push({
            id: `${t('skillTimeline.attackTeam')}${t('skillTimeline.skillDuration')}`,
            color: themeColors.durationColor,
            data: durationSeriesData,
          });
        }
      }

      // Process defense team (teamIndex 1)
      if (defenseSkillEvents) {
        const baseY = totalYAxisHeight - 3; // Defense team position (top)
        const defenseSeriesData: ChartPoint[] = [];
        const durationSeriesData: ChartPoint[] = [];

        // Defense charge full event
        const defenseChargeFullFrame = defenseSkillEvents[0]?.frame - 26;
        if (defenseChargeFullFrame && defenseChargeFullFrame > 0) {
          defenseSeriesData.push({
            x: convertTime(defenseChargeFullFrame),
            y: baseY + 2,
            label: t('skillTimeline.chargeFull'),
            type: 'charge',
          });
        }

        // Defense skill events
        defenseSkillEvents.forEach(event => {
          defenseSeriesData.push({
            x: convertTime(event.frame),
            y: baseY + 2,
            label: event.characterName,
            type: 'skill',
          });

          // Check for 031's skill duration
          addDurationEventsFor031(event, baseY, durationSeriesData);
        });

        // Add defense team series
        if (defenseSeriesData.length > 0) {
          series.push({
            id: t('skillTimeline.defenseTeam'),
            color: themeColors.teamColors[1],
            data: defenseSeriesData.sort((a, b) => a.x - b.x),
          });
        }

        // Add defense duration series
        if (durationSeriesData.length > 0) {
          series.push({
            id: `${t('skillTimeline.defenseTeam')}${t('skillTimeline.skillDuration')}`,
            color: themeColors.durationColor,
            data: durationSeriesData,
          });
        }
      }

      return series;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      battle,
      maxFrames,
      t,
      i18n.language,
      getCharacterConfig,
      configs,
      convertTime,
      themeColors,
      maxTime,
      addDurationEventsFor031,
    ]
  );

  // Calculate dynamic X-axis range based on actual data points
  const xAxisRange = useMemo(() => {
    const allXValues: number[] = [];

    // Collect all X values from data series
    data.forEach(series => {
      series.data.forEach((point: ChartPoint) => {
        allXValues.push(point.x);
      });
    });

    // Add key points that are within reasonable range
    KEY_POINTS.forEach(point => {
      const convertedTime = convertTime(point.frame);
      if (convertedTime <= maxTime) {
        allXValues.push(convertedTime);
      }
    });

    if (allXValues.length === 0) {
      return { min: 0, max: maxTime };
    }

    const minX = Math.min(...allXValues);
    const maxX = Math.max(...allXValues);

    // Add some padding (5% on each side)
    const range = maxX - minX;
    const padding = Math.max(range * 0.05, displayMode === 'seconds' ? 0.1 : 6); // Minimum padding

    if (displayMode === 'frames') {
      // For frames mode, ensure min and max are integers
      return {
        min: Math.max(0, Math.floor(minX - padding)),
        max: Math.min(maxTime, Math.ceil(maxX + padding)),
      };
    } else {
      return {
        min: Math.max(0, minX - padding),
        max: Math.min(maxTime, maxX + padding),
      };
    }
  }, [data, convertTime, maxTime, displayMode]);

  // Key point markers as vertical lines (filtered by dynamic range)
  const keyPointMarkers = KEY_POINTS.filter(point => {
    const convertedTime = convertTime(point.frame);
    return convertedTime >= xAxisRange.min && convertedTime <= xAxisRange.max;
  }).map(point => ({
    axis: 'x' as const,
    value: convertTime(point.frame),
    lineStyle: {
      stroke: point.label === 'Stun' ? themeColors.stunColor : themeColors.keyPointColor,
      strokeWidth: 2,
    },
    legend: point.label,
    legendPosition: 'top' as const,
    textStyle: {
      fill: themeColors.colors.ui.text,
      fontSize: 12,
      fontWeight: 'bold',
    },
  }));

  const allMarkers = [...keyPointMarkers];

  return (
    <>
      <Box
        h={(() => {
          const pixelsPerTick = 10; // 10 pixels per tick
          const totalTicks = 2 * 3 + 1 + 1; // 2 teams * 3 ticks per team + key points + bottom space
          const margins = 40 + 50; // top + bottom margin
          const minHeight = 70;
          return Math.max(minHeight, totalTicks * pixelsPerTick + margins);
        })()}
        style={{
          userSelect: 'none',
        }}
      >
        <ResponsiveLine
          data={data}
          margin={{ top: 40, right: 60, bottom: 50, left: 60 }}
          xScale={{ type: 'linear', min: xAxisRange.min, max: xAxisRange.max }}
          yScale={{
            type: 'linear',
            min: 0,
            max: totalYAxisHeight, // 7 ticks total
          }}
          axisTop={null}
          axisRight={null}
          axisBottom={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            legend: `Time (${timeUnit})`,
            legendOffset: 36,
            legendPosition: 'middle',
            tickValues: (() => {
              const range = xAxisRange.max - xAxisRange.min;

              if (displayMode === 'frames') {
                // For frames mode, ensure all values are integers
                const tickInterval = Math.max(30, Math.ceil(range / 10)); // At least 30 frames between ticks
                const tickCount = Math.floor(range / tickInterval) + 1;
                return Array.from(
                  { length: tickCount },
                  (_, i) => Math.round(xAxisRange.min + i * tickInterval) // Ensure integer values
                );
              } else {
                // For seconds mode, allow decimal values
                const tickInterval = Math.max(0.5, Math.ceil((range / 10) * 2) / 2); // At least 0.5s between ticks
                const tickCount = Math.floor(range / tickInterval) + 1;
                return Array.from(
                  { length: tickCount },
                  (_, i) => Math.round((xAxisRange.min + i * tickInterval) * 100) / 100
                );
              }
            })(),
          }}
          axisLeft={{
            tickSize: 5,
            tickPadding: 5,
            tickRotation: 0,
            tickValues: [],
          }}
          markers={allMarkers}
          colors={({ color }) => color}
          pointSize={6}
          pointColor={({ point }) => {
            const pointType = (point.data as { type?: string }).type;
            if (pointType === 'charge') {
              return themeColors.chargeFullColor; // Yellow indicates charge full
            } else if (pointType === 'skill') {
              return themeColors.skillActivationColor; // Blue indicates skill activation
            } else if (pointType === 'duration') {
              return themeColors.durationColor; // Green indicates duration
            }

            // Default color
            return themeColors.skillActivationColor;
          }}
          pointBorderWidth={2}
          pointLabelYOffset={-20}
          pointLabel={point => point.data.label}
          enableGridX={true}
          enableGridY={true}
          useMesh={true}
          theme={{
            ...themeColors.theme,
            tooltip: {
              // eslint-disable-next-line @typescript-eslint/ban-ts-comment
              // @ts-expect-error
              zIndex: 10000,
            },
          }}
          gridYValues={Array.from({ length: totalYAxisHeight + 1 }, (_, i) => i)}
          legends={[]}
          tooltip={({ point }) => {
            const timeValue =
              displayMode === 'seconds' ? Number(point.data.x).toFixed(3) : point.data.x;
            return (
              <Popover
                opened={true}
                withinPortal={false}
                offset={20}
                middlewares={{ flip: true, shift: true }}
              >
                <Popover.Target>
                  <div style={{ width: '1px', height: '5px' }} />
                </Popover.Target>
                <Popover.Dropdown>
                  <Stack gap={2}>
                    <Text size="sm" c="dimmed">
                      {point.seriesId}
                    </Text>
                    <Text fw={500}>{point.data.label}</Text>
                    <Text size="sm">
                      {t('skillTimeline.time')}: {timeValue} {timeUnit}
                    </Text>
                  </Stack>
                </Popover.Dropdown>
              </Popover>
            );
          }}
        />
      </Box>
    </>
  );
}
