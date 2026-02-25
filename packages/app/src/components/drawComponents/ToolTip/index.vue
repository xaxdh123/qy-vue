<template>
  <div>
    <slot></slot>
    <!-- <el-tooltip effect="dark" :open-delay="450" transition="" :content="content" placement="bottom" :auto-close="screenW?1:300">

    </el-tooltip> -->
  </div>
</template>

<script setup>
import { widthOnMitt } from '@/utils/draw2d/Emitter.js'
import { onMounted, ref } from 'vue'
const props = defineProps({
  content: {
    type: String,
    required: false
  }
})

const screenW = ref()

onMounted(() => {
  widthOnMitt((val) => {
    screenW.value = val
  })
})
</script>

<style>
.singleton-tooltip {
  transition: transform 0.1s linear;
}
</style>
