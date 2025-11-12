import { useServerRegionStore, type ServerRegion } from '@/stores/serverRegionStore';
import { SegmentedControl } from '@mantine/core';
import { useTranslation } from 'react-i18next';
import type { CSSProperties } from 'react';

interface ServerRegionToggleProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  style?: CSSProperties;
}

export function ServerRegionToggle({ size = 'sm', radius = 'md', style }: ServerRegionToggleProps) {
  const { t } = useTranslation();
  const region = useServerRegionStore(state => state.region);
  const setRegion = useServerRegionStore(state => state.setRegion);

  const data = [
    { label: t('serverRegion.global'), value: 'global' },
    { label: t('serverRegion.china'), value: 'china' },
  ];

  return (
    <SegmentedControl
      value={region}
      onChange={value => setRegion(value as ServerRegion)}
      data={data}
      size={size}
      radius={radius}
      style={style}
    />
  );
}
