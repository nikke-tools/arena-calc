import { useMediaQuery } from '@mantine/hooks';

/**
 * Custom hook for responsive breakpoints detection
 * Provides easy access to device type detection
 */
export function useBreakpoints() {
  // Define breakpoints
  const isMobile = useMediaQuery('(max-width: 767px)');
  const isTablet = useMediaQuery('(min-width: 768px) and (max-width: 1023px)');
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  // Additional useful breakpoints
  const isSmallMobile = useMediaQuery('(max-width: 480px)');
  const isLargeDesktop = useMediaQuery('(min-width: 1440px)');

  // Combined breakpoints
  const isTabletOrDesktop = useMediaQuery('(min-width: 768px)');
  const isMobileOrTablet = useMediaQuery('(max-width: 1023px)');

  return {
    isMobile,
    isTablet,
    isDesktop,
    isSmallMobile,
    isLargeDesktop,
    isTabletOrDesktop,
    isMobileOrTablet,
  };
}

/**
 * Simplified hook that only returns mobile detection
 * For cases where you only need to know if it's mobile or not
 */
export function useMobile() {
  return useMediaQuery('(max-width: 767px)');
}

/**
 * Hook for custom breakpoint detection
 * @param query - Custom media query string
 * @returns boolean indicating if the query matches
 */
export function useCustomBreakpoint(query: string) {
  return useMediaQuery(query);
}
