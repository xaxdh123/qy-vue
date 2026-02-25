<template>
  <div class="fullCanvasContainer" v-loading="mainLoading">
    <Size :class="isMobile ? 'left-0' : 'right-0'" />

    <MobileMenu v-show="isMobile" />

    <Card />

    <Menu></Menu>

    <div
      @contextmenu.prevent
      ref="d2Canvas"
      class="canvasContainer w-screen h-screen absolute top-0 flex justify-center items-center bg-transparent overflow-hidden transition-opacity duration-300"
      :class="{ 'opacity-100': is2D, 'opacity-0': !is2D }"
    >
      <FabricCanvas></FabricCanvas>
    </div>

    <div
      ref="d3Canvas"
      class="transition-opacity duration-300"
      :class="{ 'opacity-100': !is2D, 'opacity-0': is2D }"
    >
      <slot></slot>
    </div>

    <Switch class="switchContainer" />

    <ToolBar v-show="isMobile" />

    <!-- <D3Dialog></D3Dialog> -->
  </div>
</template>

<script setup>
import { onMounted, ref, nextTick } from 'vue'

import Menu from '@/components/draw2d/Menu/index.vue'
import Size from '@/components/drawComponents/Size/index.vue'
import FabricCanvas from '@/components/draw2d/Canvas/index.vue'
import Card from '@/components/draw2d/Card/index.vue'
import Switch from '@/components/drawComponents/Switch/index.vue'
import MobileMenu from '@/components/draw2d/MobileMenu/index.vue'
import ToolBar from '@/components/draw2d/ToolBar/index.vue'
import D3Dialog from '@/components/Draw3dDialog/index.vue'

import { canvasBgColor } from '../drawComponents/setting'
import {
  loadingMitt,
  loadingOnMitt,
  tabChangeOnMitt,
  widthOnMitt
} from '@/utils/draw2d/Emitter.js'

const mainLoading = ref(true)
const isMobile = ref(false)
const d2Canvas = ref()
const d3Canvas = ref()
const is2D = ref(true)

onMounted(() => {
  setCanvasVisibility('2D')
  canvasBgColor('#EBEDEE', '#ECE9E6')
  // canvasBgColor('#eed3be', '#c69b8b')

  widthOnMitt((val) => {
    isMobile.value = val
  })

  loadingOnMitt((val) => {
    mainLoading.value = val
  })

  tabChangeOnMitt((val) => {
    setCanvasVisibility(val)
  })
})

const setCanvasVisibility = (mode) => {
  is2D.value = mode.includes('2D')
}
</script>

<style scoped="scss">
.fullCanvasContainer {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  position: fixed;
}

.canvasContainer {
  width: calc(100% - 360px - 50px);
  left: calc(360px + 50px);
  overflow: hidden;
  transition: all 0.5s;
}
.switchContainer {
  width: calc(100% - 360px - 50px);
  left: calc(360px + 50px);
}
.opacity-0 {
  pointer-events: none;
}
</style>
<style lang="scss" scoped>
/* 媒体查询：小屏幕（手机） */
@media only screen and (max-width: 840px) {
  .canvasContainer {
    width: 100%;
    left: 0;
    overflow: hidden;
    transition: all 0.5s;
  }
  .switchContainer {
    width: 100%;
    left: 0;
  }
}
</style>
