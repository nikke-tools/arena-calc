import { useComputedColorScheme } from '@mantine/core';
import { useMemo } from 'react';

export function useChartTheme() {
  const colorScheme = useComputedColorScheme();
  const isDark = colorScheme === 'dark';

  return useMemo(() => {
    // Define all colors in one place
    const colors = {
      team: {
        primary: isDark ? '#60a5fa' : '#3b82f6',
        secondary: isDark ? '#f87171' : '#ef4444',
        tertiary: isDark ? '#34d399' : '#10b981',
      },
      character: {
        blue: isDark ? '#5eead4' : '#14b8a6', // teal
        red: isDark ? '#fb7185' : '#f43f5e', // rose
        green: isDark ? '#34d399' : '#10b981',
        yellow: isDark ? '#a3e635' : '#65a30d', // lime
        purple: isDark ? '#a78bfa' : '#8b5cf6',
      },
      special: {
        totalCharge: isDark ? '#ff6b6b' : '#dc2626',
        stun: isDark ? '#f87171' : '#ef4444',
        keyPoint: isDark ? '#fcd34d' : '#fbbf24',
        attackChargeFull: isDark ? '#60a5fa' : '#3b82f6', // blue
        defenseChargeFull: isDark ? '#f87171' : '#ef4444', // red
        sameChargeFull: '#E9AFDD', //
        skillActivation: isDark ? '#60a5fa' : '#3b82f6',
        duration: isDark ? '#34d399' : '#10b981',
      },
      ui: {
        text: isDark ? '#f3f4f6' : '#374151',
        grid: isDark ? '#374151' : '#e5e7eb',
        symbolBorder: isDark ? 'rgba(255, 255, 255, 0.3)' : 'rgba(0, 0, 0, 0.5)',
      },
    };

    // Create arrays for team and character colors
    const teamColors = [colors.team.primary, colors.team.secondary, colors.team.tertiary];
    const characterColors = [
      colors.character.blue,
      colors.character.red,
      colors.character.green,
      colors.character.yellow,
      colors.character.purple,
    ];

    return {
      colors,
      // Color arrays for direct use
      teamColors,
      characterColors,

      // Special colors
      totalChargeColor: colors.special.totalCharge,
      stunColor: colors.special.stun,
      keyPointColor: colors.special.keyPoint,
      chargeFullColor: colors.special.attackChargeFull,
      skillActivationColor: colors.special.skillActivation,
      durationColor: colors.special.duration,
      symbolBorderColor: colors.ui.symbolBorder,

      // Chart theme configuration
      theme: {
        background: 'transparent',
        text: {
          fill: colors.ui.text,
        },
        grid: {
          line: {
            stroke: colors.ui.grid,
            strokeWidth: 1,
          },
        },
        axis: {
          ticks: {
            text: {
              fill: colors.ui.text,
            },
          },
          legend: {
            text: {
              fill: colors.ui.text,
            },
          },
        },
        crosshair: {
          line: {
            stroke: colors.ui.text,
            strokeWidth: 1,
            strokeOpacity: 0.8,
          },
        },
      },
    };
  }, [isDark]);
}
