import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

export type ServerRegion = 'global' | 'china';

interface ServerRegionState {
  region: ServerRegion;
  setRegion: (region: ServerRegion) => void;
  toggleRegion: () => void;
}

export const useServerRegionStore = create<ServerRegionState>()(
  devtools(
    persist(
      (set, get) => ({
        // Default to global server
        region: 'global',

        // Set specific region
        setRegion: region => {
          set({ region });
        },

        // Toggle between global and china
        toggleRegion: () => {
          const currentRegion = get().region;
          set({ region: currentRegion === 'global' ? 'china' : 'global' });
        },
      }),
      {
        name: 'server-region-store',
        version: 1,
      }
    ),
    {
      name: 'server-region-store',
      enabled: import.meta.env.DEV,
    }
  )
);
