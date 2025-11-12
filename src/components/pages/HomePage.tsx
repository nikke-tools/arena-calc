import { ScrollArea } from '@mantine/core';
import { useMemo } from 'react';
import { gameData } from '@/data/loader';
import { ServerRegion } from '@/models/types';
import { useServerRegionStore } from '@/stores/serverRegionStore';
import { TeamBuilder } from '@/components/TeamBuilder';

export function HomePage() {
  // Get server region state
  const region = useServerRegionStore(state => state.region);

  // Get characters filtered by current region - memoized to prevent unnecessary re-renders
  const characters = useMemo(() => {
    return gameData.getCharactersByRegion(
      region === 'global' ? ServerRegion.Global : ServerRegion.China
    );
  }, [region]); // Only re-create the array when region changes

  return (
    <ScrollArea type="always">
      <TeamBuilder characters={characters} />
    </ScrollArea>
  );
}
