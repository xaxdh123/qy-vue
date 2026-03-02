<template>
  <div
    class="absolute w-[40px] h-auto bg-white rounded-lg pb-1 pt-1 top-3 right-3 flex flex-col items-center z-[50]"
    v-if="tabName.includes('2D')"
  >
    <div class="flex justify-center items-center w-[80%] h-[30px]">
      <i
        @click="iconClickMitt('undo')"
        class="icon-[icon-park-outline--back] text-stone-800 text-lg"
      ></i>
    </div>
    <div class="flex justify-center items-center w-[80%] h-[30px] mt-1">
      <i
        @click="iconClickMitt('redo')"
        class="icon-[icon-park-outline--next] text-stone-800 text-lg"
      ></i>
    </div>
    <div class="flex justify-center items-center w-[80%] h-[30px] mt-1">
      <i
        @click="delObj()"
        class="icon-[icon-park-outline--delete] text-stone-800 text-lg"
      ></i>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  iconClickMitt,
  tabChangeOnMitt,
  delObjMitt
} from '@/utils/draw2d/Emitter.js'
import { getCanvas3DInstanceOnMitt } from '@/utils/draw3d/Emitter'

const tabName = ref('2D')
let dragFlag = ref(false)
let world = null

onMounted(() => {
  tabChangeOnMitt((val) => {
    tabName.value = val
  })
  getCanvas3DInstanceOnMitt((val) => {
    world = val.world
  })
})

watch(
  () => dragFlag.value,
  (val) => {
    world.dragUtils.toggle(val)
  }
)

const delObj = () => {
  delObjMitt()
}
</script>
