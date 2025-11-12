import { BurstPhase, type Character, Element, WeaponType } from '@/models/types';
import {
  getBurstPhaseImagePath,
  getBurstPhaseImageWithCaching,
  getCharacterImagePath,
  getCharacterImageWithCaching,
  getCubeImagePath,
  getCubeImageWithCaching,
  getElementImagePath,
  getElementImageWithCaching,
  getWeaponImagePath,
  getWeaponImageWithCaching,
} from '@/utils/imageUtils';
import { useEffect, useRef, useState } from 'react';

/**
 * Generic hook to load and cache images with fallback
 * @param getImagePath Function to get the initial image path
 * @param getCachedImage Function to get the cached image
 * @param dependencies Array of dependencies for useEffect
 * @returns The image URL (either from cache or network)
 */
// Simple in-memory cache for image URLs
const imageCache: Record<string, string> = {};

function useImageWithCache<T extends readonly unknown[]>(
  getImagePath: (...args: T) => string,
  getCachedImage: (...args: T) => Promise<string>,
  dependencies: T
): string {
  // Generate a cache key based on function name and dependencies
  const cacheKey = `${getCachedImage.name}_${dependencies
    .map(d =>
      typeof d === 'object' && d !== null
        ? // For objects, use id or other unique identifier if available
          'id' in d
          ? d.id
          : JSON.stringify(d)
        : String(d)
    )
    .join('_')}`;

  // Check if we already have this image in our cache
  const cachedUrl = imageCache[cacheKey];

  const imagePath = getImagePath(...dependencies);
  // Only use the original path as initial value if we have memory cache, otherwise use empty string
  // This prevents the browser from making network requests before IndexedDB query completes
  const [image, setImage] = useState<string>(cachedUrl || 'data:,');

  // Use a ref to track if this is the first render
  const isFirstRender = useRef(true);
  // Add a ref to track the previous cache key
  const prevCacheKeyRef = useRef<string>(cacheKey);

  useEffect(() => {
    // Check if the cache key has changed (which means dependencies changed)
    const cacheKeyChanged = prevCacheKeyRef.current !== cacheKey;

    // Update the cache key reference
    prevCacheKeyRef.current = cacheKey;

    // If we have a cached URL and the cache key hasn't changed, don't make another request
    if (cachedUrl && !cacheKeyChanged) {
      return;
    }

    let isMounted = true;

    const loadCachedImage = async () => {
      try {
        // Only load the image if this is the first render, cache key changed, or we don't have it in cache
        if (isFirstRender.current || cacheKeyChanged || !imageCache[cacheKey]) {
          const cachedImageUrl = await getCachedImage(...dependencies);

          // Store in our module-level cache
          imageCache[cacheKey] = cachedImageUrl;

          if (isMounted) {
            setImage(cachedImageUrl);
          }
        }
      } catch (error) {
        console.error('Error loading cached image:', error);
        // Fallback to original path if there's an error
        if (isMounted) {
          setImage(imagePath);
        }
      } finally {
        // Mark that we've completed the first render
        isFirstRender.current = false;
      }
    };

    void loadCachedImage();

    return () => {
      isMounted = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imagePath, cacheKey]);

  return image;
}

/**
 * Custom hook to load and cache character images
 * @param character The character object
 * @returns The image URL (either from cache or network)
 */
export function useCharacterImageWithCache(character: Character): string {
  return useImageWithCache(getCharacterImagePath, getCharacterImageWithCaching, [character]);
}

/**
 * Custom hook to load and cache element images
 * @param element The element type
 * @returns The image URL (either from cache or network)
 */
export function useElementImageWithCache(element: Element): string {
  return useImageWithCache(getElementImagePath, getElementImageWithCaching, [element]);
}

/**
 * Custom hook to load and cache weapon images
 * @param weaponType The weapon type
 * @returns The image URL (either from cache or network)
 */
export function useWeaponImageWithCache(weaponType: WeaponType): string {
  return useImageWithCache(getWeaponImagePath, getWeaponImageWithCaching, [weaponType]);
}

/**
 * Custom hook to load and cache burst phase images
 * @param burstPhase The burst phase
 * @returns The image URL (either from cache or network)
 */
export function useBurstPhaseImageWithCache(burstPhase: BurstPhase): string {
  return useImageWithCache(getBurstPhaseImagePath, getBurstPhaseImageWithCaching, [burstPhase]);
}

/**
 * Custom hook to load and cache cube images
 * @param cubeType The cube type ('adjutant' | 'quantum' | 'none')
 * @param size The size variant ('default' | '24')
 * @returns The image URL (either from cache or network)
 */
export function useCubeImageWithCache(
  cubeType: 'adjutant' | 'quantum' | 'none',
  size: 'default' | '24' = 'default'
): string {
  const result = useImageWithCache(getCubeImagePath, getCubeImageWithCaching, [cubeType, size]);

  // For 'none' type, always return empty string regardless of what useImageWithCache returns
  if (cubeType === 'none') {
    return '';
  }

  return result;
}
