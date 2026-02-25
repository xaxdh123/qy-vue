<template>
  <div
    class="bottom-[95px] absolute containerCenter bg-white rounded-[12px] flex p-[4px] pl-[25px] pr-[25px] pt-[10px] pb-[10px] justify-around items-center select-none"
  >
    <span
      class="w-[50px] text-sm mr-[10px] text-gray-600"
      :class="{ 'cursor-pointer hover:text-[#77b86d]': !progressDisabled }"
      @click="!progressDisabled ? (progress = 0) : ''"
      >展开</span
    >
    <MSlider
      v-model="progress"
      size="small"
      :min="0"
      :max="100"
      :show-tooltip="false"
      :disabled="progressDisabled"
    />
    <span
      class="w-[50px] text-sm ml-[20px] text-gray-600"
      :class="{ 'cursor-pointer hover:text-[#77b86d]': !progressDisabled }"
      @click="!progressDisabled ? (progress = 100) : ''"
      >合上</span
    >
  </div>
</template>

<script setup>
import {
  animationIsFinishedOnMitt,
  getCanvas3DInstanceOnMitt
} from '@/utils/draw3d/Emitter'
import { ref, watch } from 'vue'
import MSlider from '@/components/drawComponents/Slider/index.vue'

const progress = ref(100)
let world = null

const progressDisabled = ref(true)

watch(
  () => progress.value,
  () => {
    world.animation.setAnimationProgress('close', progress.value)
  },
  { immediate: false }
)

getCanvas3DInstanceOnMitt((val) => {
  world = val.world
  world.animation.playAnimation('close', 1, 1, 1)
})

animationIsFinishedOnMitt((val) => {
  if (val == 'close') {
    progressDisabled.value = false
  }
})
</script>

<style lang="scss" scoped>
.containerCenter {
  left: 50%;
  transform: translateX(calc(-50% + 210px));
  width: 360px;
  box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
}

@media only screen and (max-width: 600px) {
  .containerCenter {
    left: 50%;
    transform: translateX(-50%);
    width: 70%;
    bottom: 70px;
    padding: 7px 25px 7px 25px;
  }
}
</style>
