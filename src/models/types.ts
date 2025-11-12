export enum BurstPhase {
  Phase1 = 1,
  Phase2 = 2,
  Phase3 = 3,
  Phase0 = 0,
}

// Server region enum
export enum ServerRegion {
  Global = 'global',
  China = 'china',
}

// Elements enum
export enum Element {
  Fire = 1,
  Wind = 2,
  Iron = 3,
  Electric = 4,
  Water = 5,
}

// Weapon types enum
export enum WeaponType {
  Shotgun = 'SG',
  SubmachineGun = 'SMG',
  AssaultRifle = 'AR',
  MachineGun = 'MG',
  SniperRifle = 'SR',
  RocketLauncher = 'RL',
}

// Character classes
export enum CharacterClass {
  Attacker = 'Attacker',
  Defender = 'Defender',
  Supporter = 'Supporter',
}

// Manufacturer types
export enum Manufacturer {
  Missilis = 'Missilis',
  Elysion = 'Elysion',
  Tetra = 'Tetra',
  Pilgrim = 'Pilgrim',
  Abnormal = 'Abnormal',
}

export enum CharacterRarity {
  R = 'R',
  SR = 'SR',
  SSR = 'SSR',
}

export type LanguageCode = 'en' | 'zh' | 'ja' | 'ko' | 'fr';

export type MultiLanguageText = {
  en: string;
  zh?: string;
  ja?: string;
  ko?: string;
  fr?: string;
};

export interface Character {
  id: string;
  name: MultiLanguageText;
  serverRegion: ServerRegion;
  phase: BurstPhase;
  element: Element;
  weaponType: WeaponType;
  characterClass: CharacterClass;
  manufacturer: Manufacturer;
  rarity: CharacterRarity;
  rarelyUsed: boolean;
  // Charge generation stats
  baseChargeRate: number; // Base charge rate per bullet
  chargeMultiplier: number; // The charge multiplier per shot (considering multiple targets)
  // PVP stats
  pvpPriority?: number; // PVP priority rating for this character
  hitsPerCharacter: number;
  hitCharactersCount: number;
  attackInterval: number;
}

export interface Team {
  characters: (Character | null)[];
  // Link state
  linkStatus: CharacterLinkStatus | null;
  teamType: 'attack' | 'defense'; // Add team type for configuration lookup
}

// Battle state model - represents the current battle configuration
export interface BattleState {
  id: string;
  attackTeam: Team;
  defenseTeam: Team;
}

// Data structure interface
export interface GameData {
  characters: Character[];
  getCharactersByRegion: (region: ServerRegion) => Character[];
}

// Link state enum for character linking functionality
export enum LinkState {
  NONE = 'none',
  CASTING = 'casting',
  SELECTABLE = 'selectable',
  LINKED = 'linked',
}

// Link status interface
export interface CharacterLinkStatus {
  casterId?: string;
  targetIds: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
  type: 'major' | 'minor' | 'patch';
  changes: {
    added?: MultiLanguageText[];
    changed?: MultiLanguageText[];
    fixed?: MultiLanguageText[];
    removed?: MultiLanguageText[];
  };
}
