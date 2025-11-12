import { Box } from '@mantine/core';
import type { CSSProperties, MouseEvent, ReactNode } from 'react';

// Reusable hexagonal icon component
export interface HexIconProps {
  children: ReactNode;
  backgroundColor?: string;
  size?: number;
  onClick?: (e: MouseEvent) => void;
  style?: CSSProperties;
}

export function HexIcon({
  children,
  backgroundColor = '#3b4147',
  size = 22,
  onClick,
  style,
}: HexIconProps) {
  const hexClipPath = 'polygon(50% 0%, 93.3% 25%, 93.3% 75%, 50% 100%, 6.7% 75%, 6.7% 25%)';

  return (
    <Box
      style={{
        width: size,
        height: size,
        backgroundColor: 'white',
        clipPath: hexClipPath,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: onClick ? 'pointer' : undefined,
        ...style,
      }}
      onClick={onClick}
    >
      <Box
        style={{
          width: size - 2,
          height: size - 2,
          backgroundColor,
          clipPath: hexClipPath,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {children}
      </Box>
    </Box>
  );
}
