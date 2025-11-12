import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';

interface ChangelogState {
  lastSeenVersion: string | null;
  setLastSeenVersion: (version: string) => void;
  hasSeenVersion: (version: string) => boolean;
}

export const useChangelogStore = create<ChangelogState>()(
  devtools(
    persist(
      (set, get) => ({
        // Last seen changelog version
        lastSeenVersion: null,

        // Set the last seen version
        setLastSeenVersion: (version: string) => {
          set({ lastSeenVersion: version });
        },

        // Check if user has seen a specific version
        hasSeenVersion: (version: string) => {
          const { lastSeenVersion } = get();
          return lastSeenVersion === version;
        },
      }),
      {
        name: 'changelog-store',
        version: 1,
      }
    ),
    {
      name: 'changelog-store',
      enabled: import.meta.env.DEV,
    }
  )
);
