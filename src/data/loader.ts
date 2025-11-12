import type { Character, MultiLanguageText } from '@/models/types';
import {
  BurstPhase,
  CharacterClass,
  CharacterRarity,
  Element,
  Manufacturer,
  ServerRegion,
  WeaponType,
} from '@/models/types';

import rawData from '@/data/data.json';
import type { GameData } from '@/models/types';

// Type definition for raw character data
interface RawCharacterData {
  id: string;
  name?: MultiLanguageText;
  rarity?: number;
  class?: number;
  weapon?: number;
  manufacturer?: number;
  burst?: number;
  element?: number;
  pvpPriority?: number;
  baseChargeRate?: number;
  chargeMultiplier?: number;
  visible?: boolean;
  hitsPerCharacter?: number;
  hitCharactersCount?: number;
  attackInterval?: number;
  // Other fields we don't need for mapping
  [key: string]: unknown;
}

interface RawGameData {
  'global-nikkes': RawCharacterData[];
  'china-nikkes': RawCharacterData[];
}

// Type assertion for imported data
const typedRawData = rawData as RawGameData;

function mapWeaponType(weaponId: number): WeaponType {
  switch (weaponId) {
    case 1:
      return WeaponType.Shotgun; // SG
    case 2:
      return WeaponType.RocketLauncher; // RL
    case 3:
      return WeaponType.SniperRifle; // SR
    case 4:
      return WeaponType.AssaultRifle; // AR
    case 5:
      return WeaponType.SubmachineGun; // SMG
    case 6:
      return WeaponType.MachineGun; // MG
    default:
      throw new Error(`Unknown weapon type: ${weaponId}`);
  }
}

function mapCharacterClass(classId: number): CharacterClass {
  switch (classId) {
    case 1:
      return CharacterClass.Attacker;
    case 2:
      return CharacterClass.Defender;
    case 3:
      return CharacterClass.Supporter;
    default:
      return CharacterClass.Attacker; // Default fallback
  }
}

function mapManufacturer(manufacturerId: number): Manufacturer {
  switch (manufacturerId) {
    case 1:
      return Manufacturer.Elysion;
    case 2:
      return Manufacturer.Missilis;
    case 3:
      return Manufacturer.Tetra;
    case 4:
      return Manufacturer.Pilgrim;
    case 5:
      return Manufacturer.Abnormal;
    default:
      return Manufacturer.Abnormal; // Default fallback
  }
}

function mapRarity(rarityId: number): CharacterRarity {
  switch (rarityId) {
    case 1:
      return CharacterRarity.SSR;
    case 2:
      return CharacterRarity.SR;
    case 3:
      return CharacterRarity.R;
    default:
      return CharacterRarity.SR; // Default fallback
  }
}

// Helper function to map raw character data to Character interface
function mapCharacterData(rawCharacter: RawCharacterData, serverRegion: ServerRegion): Character {
  // Check if required fields are present
  if (
    !rawCharacter.name?.en ||
    rawCharacter.rarity === undefined ||
    rawCharacter.class === undefined ||
    rawCharacter.weapon === undefined ||
    rawCharacter.manufacturer === undefined ||
    rawCharacter.burst === undefined ||
    rawCharacter.element === undefined
  ) {
    throw new Error(`Character ${rawCharacter.id} is missing required data fields`);
  }

  return {
    id: rawCharacter.id,
    name: rawCharacter.name,
    serverRegion,
    phase: rawCharacter.burst as BurstPhase,
    element: rawCharacter.element as Element,
    weaponType: mapWeaponType(rawCharacter.weapon),
    characterClass: mapCharacterClass(rawCharacter.class),
    manufacturer: mapManufacturer(rawCharacter.manufacturer),
    rarity: mapRarity(rawCharacter.rarity),
    rarelyUsed: rawCharacter.visible === false,
    pvpPriority: rawCharacter.pvpPriority,
    hitsPerCharacter: rawCharacter.hitsPerCharacter,
    hitCharactersCount: rawCharacter.hitCharactersCount,
    attackInterval: rawCharacter.attackInterval,
    baseChargeRate: rawCharacter.baseChargeRate,
    chargeMultiplier: rawCharacter.chargeMultiplier,
    extraChargeConditions: rawCharacter.extraChargeConditions,
  } as Character;
}

// Process global characters
const globalCharacters = typedRawData['global-nikkes'].map(character =>
  mapCharacterData(character, ServerRegion.Global)
);

// Process china characters
const chinaCharacters = typedRawData['china-nikkes'].map(character =>
  mapCharacterData(character, ServerRegion.China)
);

// Export the combined game data
export const gameData: GameData = {
  characters: [...globalCharacters, ...chinaCharacters].sort((a, b) => {
    // Sort by pvpPriority: undefined values go to the end, otherwise sort by numeric value (lowest first)
    if (a.pvpPriority === undefined && b.pvpPriority === undefined) return 0;
    if (a.pvpPriority === undefined) return 1;
    if (b.pvpPriority === undefined) return -1;
    return a.pvpPriority - b.pvpPriority;
  }),

  getCharactersByRegion: (region: ServerRegion) => {
    return gameData.characters.filter(char => char.serverRegion === region);
  },
};
