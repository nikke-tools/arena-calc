import { BurstPhase, type Character, Element, WeaponType } from '@/models/types';
import { getImageWithCache } from './imageCache';

/**
 * Get the image path for a character, with priority for local images
 * @param character The character object
 * @returns The image path to use
 */
export function getCharacterImagePath(character: Character): string {
  // Replace spaces with underscores in character name
  let formattedName = character.name.en.replace(':', '');
  formattedName = formattedName.replace(/\s+/g, '_');
  return `/characters/${formattedName}_${character.id}.png`;
}

/**
 * Get the character image with caching
 * @param character The character object
 * @returns Promise that resolves to the image URL (either from cache or network)
 */
export async function getCharacterImageWithCaching(character: Character): Promise<string> {
  const imagePath = getCharacterImagePath(character);
  return getImageWithCache(imagePath, 'character', character.id);
}

/**
 * Get the image path for an element icon
 * @param element The element type
 * @returns The image path to use for the element icon
 */
export function getElementImagePath(element: Element): string {
  // Now element is directly a number, so we can use it directly
  return `/elements/${element}.png`;
}

/**
 * Get the element image with caching
 * @param element The element type
 * @returns Promise that resolves to the image URL (either from cache or network)
 */
export async function getElementImageWithCaching(element: Element): Promise<string> {
  const imagePath = getElementImagePath(element);
  return getImageWithCache(imagePath, 'element', element.toString());
}

/**
 * Get the image path for a weapon icon
 * @param weaponType The weapon type
 * @returns The image path to use for the weapon icon
 */
export function getWeaponImagePath(weaponType: WeaponType): string {
  const weaponMap: Record<WeaponType, string> = {
    [WeaponType.Shotgun]: '1',
    [WeaponType.RocketLauncher]: '2',
    [WeaponType.SniperRifle]: '3',
    [WeaponType.AssaultRifle]: '4',
    [WeaponType.SubmachineGun]: '5',
    [WeaponType.MachineGun]: '6',
  };
  return `/weapons/${weaponMap[weaponType]}.png`;
}

/**
 * Get the weapon image with caching
 * @param weaponType The weapon type
 * @returns Promise that resolves to the image URL (either from cache or network)
 */
export async function getWeaponImageWithCaching(weaponType: WeaponType): Promise<string> {
  const imagePath = getWeaponImagePath(weaponType);
  return getImageWithCache(imagePath, 'weapon', 'x_' + weaponType.toString());
}

/**
 * Get the image path for a burst phase icon
 * @param burstPhase The burst phase
 * @returns The image path to use for the burst phase icon
 */
export function getBurstPhaseImagePath(burstPhase: BurstPhase): string {
  const burstMap: Record<BurstPhase, string> = {
    [BurstPhase.Phase1]: '1',
    [BurstPhase.Phase2]: '2',
    [BurstPhase.Phase3]: '3',
    [BurstPhase.Phase0]: '0',
  };
  return `/bursts/${burstMap[burstPhase]}.png`;
}

/**
 * Get the burst phase image with caching
 * @param burstPhase The burst phase
 * @returns Promise that resolves to the image URL (either from cache or network)
 */
export async function getBurstPhaseImageWithCaching(burstPhase: BurstPhase): Promise<string> {
  const imagePath = getBurstPhaseImagePath(burstPhase);
  return getImageWithCache(imagePath, 'burst', burstPhase.toString());
}

/**
 * Get the image path for a cube icon
 * @param cubeType The cube type ('adjutant' | 'quantum' | 'none')
 * @param size The size variant ('default' | '24')
 * @returns The image path to use for the cube icon
 */
export function getCubeImagePath(
  cubeType: 'adjutant' | 'quantum' | 'none',
  size: 'default' | '24' = 'default'
): string {
  // Return empty string for 'none' type
  if (cubeType === 'none') {
    return '';
  }

  if (size === '24') {
    return `/cubes/${cubeType}-24x24.webp`;
  }
  return `/cubes/${cubeType}.png`;
}

/**
 * Get the cube image with caching
 * @param cubeType The cube type ('adjutant' | 'quantum' | 'none')
 * @param size The size variant ('default' | '24')
 * @returns Promise that resolves to the image URL (either from cache or network)
 */
export async function getCubeImageWithCaching(
  cubeType: 'adjutant' | 'quantum' | 'none',
  size: 'default' | '24' = 'default'
): Promise<string> {
  const imagePath = getCubeImagePath(cubeType, size);
  // Return empty string for 'none' type
  if (cubeType === 'none') {
    return '';
  }
  return getImageWithCache(imagePath, `cube_${size}`, cubeType);
}
