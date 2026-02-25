import { ref } from 'vue';
import { useBreakpoints as vueUseBreakpoints } from '@vueuse/core';

export function useBreakpoints(breakpoints) {
  const breakpointsRef = vueUseBreakpoints(breakpoints);
  return {
    isGreater: breakpointsRef.isGreater,
    isSmaller: breakpointsRef.isSmaller,
    isBetween: breakpointsRef.isBetween,
    isMobile: breakpointsRef.isMobile,
    isTablet: breakpointsRef.isTablet,
    isDesktop: breakpointsRef.isDesktop,
  };
} 