<template>
  <div class="d3Container">
    <canvas
      ref="threeContainer"
      style="width: 100%; height: 100%; z-index: 999; border-radius: 5px"
    ></canvas>
  </div>

  <Menu></Menu>

  <ToolBar></ToolBar>

  <AnimationControls v-show="animationLength > 0"></AnimationControls>
</template>

<script setup>
import { ref, onMounted } from 'vue'

import Menu from '@/components/draw3d/Menu/index.vue'
import ToolBar from '@/components/draw3d/ToolBar/index.vue'
import AnimationControls from '@/components/draw3d/AnimationControls/index.vue'

import World from '@/utils/draw3d/World'
import Material from '@/utils/draw3d/Material'
import { getCanvas3DInstanceOnMitt } from '@/utils/draw3d/Emitter'
import { tabChangeOnceMitt } from '@/utils/draw2d/Emitter'

const threeContainer = ref(null)
const isFull = ref(true)
const selectMesh = ref('')
let world = null
const animationLength = ref(0)

onMounted(() => {
  if (threeContainer.value) {
    world = new World(threeContainer.value)

    tabChangeOnceMitt((val) => {
      if (val.includes('3D')) {
        world.loadModel(['/model/sxbtb.glb'])
      }
    })

    getCanvas3DInstanceOnMitt((val) => {
      animationLength.value = val.world.model.animations.length
    })
  }
})
</script>

<style lang="scss" scoped>
.d3Container {
  width: calc(100% - 360px - 50px);
  left: calc(360px + 50px);
  height: 100%;
  position: absolute;
}

@media only screen and (max-width: 840px) {
  .d3Container {
    width: 100%;
    left: 0;
  }
}
</style>
