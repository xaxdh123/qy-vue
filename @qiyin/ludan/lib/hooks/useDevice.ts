import { useBreakpoints } from '@vueuse/core'
import { computed, unref } from 'vue'

export interface DeviceBreakpoints {
  mobile?: number
  tablet?: number
  laptop?: number
  desktop?: number
}

export interface DeviceReturn {
  isMobile: boolean
  isTablet: boolean
  isLaptop: boolean
  isDesktop: boolean
  notMobile: boolean
}

export default function useDevice(
  customBreakpoints?: DeviceBreakpoints
): DeviceReturn {
  const breakpoints = useBreakpoints({
    mobile: 0,
    tablet: 640,
    laptop: 1024,
    desktop: 1280,
    ...customBreakpoints
  })

  const isMobile = breakpoints.isSmaller('tablet')
  const notMobile = breakpoints.isGreater('tablet')
  const isTablet = breakpoints.isInBetween('tablet', 'laptop')
  const isLaptop = breakpoints.isInBetween('laptop', 'desktop')
  const isDesktop = breakpoints.isGreater('desktop')

  return {
    isMobile: unref(isMobile),
    isTablet: unref(isTablet),
    isLaptop: unref(isLaptop),
    isDesktop: unref(isDesktop),
    notMobile: unref(notMobile)
  }
}
