import { type ChangelogEntry } from '@/models/types';

// Auto import all changelog files using Vite's import.meta.glob
const changelogModules = import.meta.glob('./*.json', { eager: true });

export function getAllChangelogs(): ChangelogEntry[] {
  const changelogs: ChangelogEntry[] = [];

  // Process all imported changelog files
  Object.entries(changelogModules).forEach(([, module]) => {
    const changelog = (module as { default: ChangelogEntry }).default || module;
    changelogs.push(changelog);
  });

  // Sort by version number (newest first)
  return changelogs.sort((a, b) => {
    const versionA = a.version.split('.').map(Number);
    const versionB = b.version.split('.').map(Number);

    for (let i = 0; i < Math.max(versionA.length, versionB.length); i++) {
      const numA = versionA[i] || 0;
      const numB = versionB[i] || 0;

      if (numA !== numB) {
        return numB - numA; // Descending order
      }
    }

    // If versions are same, sort by date
    return new Date(b.date).getTime() - new Date(a.date).getTime();
  });
}

// Get the latest changelog entry
export function getLatestChangelog(): ChangelogEntry | null {
  const changelogs = getAllChangelogs();
  return changelogs.length > 0 ? changelogs[0] : null;
}

// Get changelogs by type
export function getChangelogsByType(type: 'major' | 'minor' | 'patch'): ChangelogEntry[] {
  return getAllChangelogs().filter(changelog => changelog.type === type);
}

// Get specific version changelog
export function getChangelogByVersion(version: string): ChangelogEntry | undefined {
  return getAllChangelogs().find(changelog => changelog.version === version);
}
