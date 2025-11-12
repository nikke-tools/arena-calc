import db from '@/db/db';

/**
 * Fetches an image from the network and stores it in IndexedDB
 * @param url The URL of the image to fetch
 * @param id The ID to use for storing the image in IndexedDB
 * @returns A Promise that resolves to a blob URL for the image
 */
async function fetchAndCacheImage(url: string, id: string): Promise<string> {
  try {
    // Fetch the image from the network
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
    }
    // Ensure the response is actually an image (avoid caching HTML fallbacks)
    const contentType = response.headers.get('Content-Type') ?? '';
    if (!contentType.startsWith('image/')) {
      throw new Error(`Unexpected content type for image: ${contentType || 'unknown'}`);
    }

    // Convert the response to a blob
    const blob = await response.blob();

    // Store the blob in IndexedDB
    await db.images.put({ id, data: blob });

    // Return a blob URL for the image
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Error fetching and caching image:', error);
    throw error;
  }
}

/**
 * Gets an image from IndexedDB cache or fetches it from the network if not found
 * @param url The URL of the image
 * @param type The type of image (e.g., 'character', 'element', etc.)
 * @param id The ID of the image
 * @returns A Promise that resolves to a blob URL for the image
 */
export async function getImageWithCache(url: string, type: string, id: string): Promise<string> {
  const cacheId = `${type}_${id}`;

  try {
    // Try to get the image from IndexedDB
    const cachedImage = await db.images.get(cacheId);

    if (cachedImage) {
      // If found in cache, return a blob URL
      return URL.createObjectURL(cachedImage.data);
    } else {
      // If not found in cache, fetch and cache it
      return await fetchAndCacheImage(url, cacheId);
    }
  } catch (error) {
    console.error('Error getting image with cache:', error);
    // If there's an error, fall back to the original URL
    return url;
  }
}
