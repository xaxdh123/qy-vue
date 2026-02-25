<template>
  <div
    class="absolute w-[40px] h-auto bg-white rounded-[12px] pb-1 pt-1 top-10 right-4 flex flex-col items-center z-[50]"
    v-if="isShow"
  >
    <div
      :class="[
        'flex',
        'justify-center',
        'items-center',
        'w-[80%]',
        'h-[30px]',
        'rounded-[12px]',
        'transition-all',
        'duration-500',
        dragFlag ? 'bg-[#77B86d]' : 'bg-[#FFFFFF]'
      ]"
      @click="dragFlag = !dragFlag"
    >
      <i
        :class="[
          'icon-[icon-park-outline--bye]',
          'text-lg',
          dragFlag ? 'text-white' : 'text-stone-800'
        ]"
      ></i>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import {
  iconClickMitt,
  tabChangeOnMitt,
  delObjMitt,
  widthOnMitt
} from '@/utils/draw2d/Emitter.js'
import { getCanvas3DInstanceOnMitt } from '@/utils/draw3d/Emitter'

const tabName = ref('3D')
let dragFlag = ref(false)
const isMobile = ref(false)
let world = null
const isShow = ref(true)

onMounted(() => {
  isMobile.value = document.body.clientWidth <= 840

  tabChangeOnMitt((val) => {
    tabName.value = val
  })

  getCanvas3DInstanceOnMitt((val) => {
    world = val.world
  })

  widthOnMitt((val) => {
    isMobile.value = val
  })
})

watch([tabName, isMobile], ([tab, mobile]) => {
  isShow.value = tab.includes('3D') && mobile
})

// watch(
//   () => dragFlag.value,
//   (val) => {
//     world.dragUtils.toggle(val)
//   }
// )

const delObj = () => {
  delObjMitt()
  closeSelect()
  // selectedObjType.value = null
  // selectedObj.value = null
}
</script>
