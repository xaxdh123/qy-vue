<template>
  <div>
    <h2
      class="pl-2 border-l-4 border-solid border-blue-500 border-t-0 border-r-0 border-b-0"
    >
      最新进度图
    </h2>
    <schedule
      class="sm:w-[90vw] w-[1200px] sm:h-[300px] h-[600px] mx-auto bg-gray-50"
      :scaleX="0.85"
      :scaleY="0.6"
      :chartWidth="isTablet ? 1200 : 500"
      :chartHeight="isTablet ? 600 : 300"
      :flow-produce-no="props.normalArrangeNo"
      :getApi="ArrangeAPI.getNodeByNormal"
      code="normalArrangeNo"
    />
  </div>
</template>
<script setup lang="jsx">
import { ArrangeAPI } from '@/api/__generated__'
import schedule from '@/components/flowChart/index'
import { useBreakpoints } from '@vueuse/core';

const props = defineProps(['normalArrangeNo'])
console.log(props.normalArrangeNo);

const breakpoints = useBreakpoints({
  tablet: 640,
  laptop: 1024,
  desktop: 1280
})
const isTablet = breakpoints.isGreater('tablet')
</script>
