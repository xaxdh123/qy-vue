<template>
  <div
    class="absolute z-20 bottom-0 w-full h-[58px] bg-white flex justify-start items-center"
  >
    <div class="flex justify-around items-center w-[60%]">
      <div class="itemC">
        <i
          class="icon-[icon-park-outline--background-color] text-stone-800 text-[26px] w-[50px] block"
        >
          <div>
            <ColorPicker :type="['color']" />
          </div>
        </i>
        <span class="text-[10px] text-[#a7a7a7] pt-1"> 背景 </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

import ColorPicker from '@/components/drawComponents/ColorPicker/index.vue'

import Position from '@/utils/draw3d/Position'
import Material from '@/utils/draw3d/Material'
import Helper from '@/utils/draw3d/Helper'
import { throttle } from 'lodash-es'
import { tabChange3DOnMitt, sceneColorMitt } from '@/utils/draw3d/Emitter'
import { modelLoadOnMitt, meshColorMitt } from '@/utils/draw3d/Emitter'

const width = ref(0)
const height = ref(0)
const weight = ref(0)

const meshList = ref([])
const selectMeshName = ref('body')
let selectMesh
let posUtils
let materialUtils
let helperUtils
let sceneColor = ref('#EBEBEB')
let meshColor = ref('#EBEBEB')
let isMobile = ref(false)

onMounted(() => {
  // setTimeout(() => {
  //   posUtils = new Position()
  //   materialUtils = new Material()
  //   helperUtils = new Helper()
  // }, 500)
  // modelLoadOnMitt((val) => {
  //   meshList.value = val.meshList
  //   meshList.value.forEach((child) => {
  //     if (child.name == selectMeshName.value) {
  //       selectMesh = child
  //     }
  //   })
  // })
})

watch(selectMeshName, (newVal) => {
  meshList.value.forEach((child) => {
    if (child.name == selectMeshName.value) {
      selectMesh = child
    }
  })
  // helperUtils.addBoxHelper(selectMesh)
})

const updateWidth = throttle((v) => {
  if (!selectMesh) return
  posUtils.updateWidth(selectMesh, v)
}, 30)
const updateHeight = throttle((v) => {
  if (!selectMesh) return
  posUtils.updateHeight(selectMesh, v)
}, 30)
const updateWeight = throttle((v) => {
  if (!selectMesh) return
  posUtils.updateWeight(selectMesh, v)
}, 30)

// const refreshCanvas = throttle((v, e) => {
//   if (v == 'scene') {
//     sceneColor.value = e
//     sceneColorMitt(sceneColor.value)
//   } else if (v == 'mesh') {
//     meshColor.value = e
//     meshColorMitt({
//       mesh: selectMesh,
//       color: meshColor.value
//     })
//   }
// })

tabChange3DOnMitt((val) => {
  selectMeshName.value = val.name
})
</script>
<style lang="scss" scoped>
.noScroll ::-webkit-scrollbar {
  display: none;
}
.itemC {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-direction: column;
}
</style>
