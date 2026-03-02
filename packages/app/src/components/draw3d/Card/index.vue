<template>
  <span class="text-sm font-bold mb-2">当前选择</span>
  <div class="w-full">
    <el-radio-group
      v-model="selectMeshName"
      class="flex-col justify-start items-center"
    >
      <div v-for="item in meshList" :key="item.id">
        <el-radio :label="item.name" size="large">{{ item.text }}</el-radio>
      </div>
    </el-radio-group>
  </div>

  <span class="text-sm font-bold mb-4 mt-2">场景颜色</span>
  <div class="w-full">
    <div class="flex items-center mb-2">
      <el-color-picker
        v-model="sceneColor"
        @keydown.capture.stop
        @active-change="(e) => refreshCanvas('scene', e)"
      />
    </div>
  </div>

  <span class="text-sm font-bold mb-4 mt-2">参数</span>
  <div class="w-full">
    <div class="flex items-center mb-2">
      <MyInputNumber
        style="width: 100px"
        v-model="selectedBoxLength"
        :pendAttr="[
          { pend: 'pre', value: '长' },
          { pend: 'after', value: 'mm' }
        ]"
        :precision="0"
        :min="1"
        :max="500"
      />
      <MSlider
        :formatTooltip="updateWidth"
        style="width: 150px"
        class="ml-5"
        v-model="selectedBoxLength"
        placement="right"
        :min="1"
        :max="500"
        :step="1"
      />
    </div>
    <div class="flex items-center mb-2">
      <MyInputNumber
        style="width: 100px"
        v-model="selectedBoxHeight"
        :pendAttr="[
          { pend: 'pre', value: '高' },
          { pend: 'after', value: 'mm' }
        ]"
        :precision="0"
        :min="1"
        :max="500"
      />
      <MSlider
        :formatTooltip="updateHeight"
        style="width: 150px"
        class="ml-5"
        v-model="selectedBoxHeight"
        placement="right"
        :min="1"
        :max="500"
        :step="1"
      />
    </div>
    <div class="flex items-center mb-2">
      <MyInputNumber
        style="width: 100px"
        v-model="selectedBoxWidth"
        :pendAttr="[
          { pend: 'pre', value: '宽' },
          { pend: 'after', value: 'mm' }
        ]"
        :precision="0"
        :min="1"
        :max="500"
      />
      <MSlider
        :formatTooltip="updateWeight"
        style="width: 150px"
        class="ml-5"
        v-model="selectedBoxWidth"
        placement="right"
        :min="1"
        :max="500"
        :step="1"
      />
    </div>
  </div>

  <span class="text-sm font-bold mb-4 mt-2">材质</span>
  <div class="w-full flex">
    <!-- 第一个图片 -->
    <div class="flex items-center" @click="changeMaterial('white')">
      <img
        src="../../../../public/texture/white.jpg"
        class="w-[45px] h-[45px] rounded-[50%] cursor-pointer img-3d"
      />
    </div>
    <!-- 第二个图片 -->
    <div class="flex items-center ml-4" @click="changeMaterial('cardBoard')">
      <img
        src="../../../../public/texture/cardBoard.jpg"
        class="w-[45px] h-[45px] rounded-[50%] cursor-pointer img-3d"
      />
    </div>
  </div>

  <span class="text-sm font-bold mb-4 mt-4">测试模型</span>
  <div class="w-full">
    <!-- 第一个图片 -->
    <el-button size="small" @click="changeModel('tdg')">天地盖</el-button>
    <el-button size="small" @click="changeModel('sxbtb')"
      >上下插盖盒-插口不同边(动画带选中面)</el-button
    >
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

import MyInputNumber from '@/components/drawComponents/InputNumber/index.vue'
import MSlider from '@/components/drawComponents/Slider/index.vue'

import Position from '@/utils/draw3d/Position'
import Material from '@/utils/draw3d/Material'
import { throttle } from 'lodash-es'
import Helper from '@/utils/draw3d/Helper'
import {
  modelLoadOnMitt,
  materialChangeOnMitt,
  getCanvas3DInstanceOnMitt,
  tabChange3DOnMitt
} from '@/utils/draw3d/Emitter'
import { canvasBgColor } from '@/components/drawComponents/setting'

const selectedBoxLength = ref(0)
const selectedBoxWidth = ref(0)
const selectedBoxHeight = ref(0)

const meshList = ref([])
const selectMeshName = ref('')
let selectMesh
let posUtils
let materialUtils
let sceneColor = ref('#EBEBEB')
let world

// 配置材质路径
const materialPaths = {
  white: '/texture/white.jpg',
  cardBoard: '/texture/cardBoard.jpg'
}

// 配置模型路径
const modelPaths = {
  tdg: '/model/tdg.glb',
  sxbtb: '/model/sxbtb.glb'
}

// 模型参数
const boxParams = [
  {
    value: selectedBoxLength,
    pendAttr: [
      { pend: 'pre', value: '长' },
      { pend: 'after', value: 'mm' }
    ],
    tooltip: (v) => `长度: ${v} mm`
  },
  {
    value: selectedBoxHeight,
    pendAttr: [
      { pend: 'pre', value: '高' },
      { pend: 'after', value: 'mm' }
    ],
    tooltip: (v) => `高度: ${v} mm`
  },
  {
    value: selectedBoxWidth,
    pendAttr: [
      { pend: 'pre', value: '宽' },
      { pend: 'after', value: 'mm' }
    ],
    tooltip: (v) => `宽度: ${v} mm`
  }
]

/** 初始化选中的 Mesh */
const updateSelectedMesh = (name) => {
  meshList.value.forEach((child) => {
    if (child.name === name) {
      selectMesh = child
      selectedBoxLength.value = child.userData.length * child.scale.x
      selectedBoxWidth.value = child.userData.width * child.scale.z
      selectedBoxHeight.value = child.userData.height * child.scale.y
    }
  })
}

onMounted(() => {
  // modelLoadOnMitt((val) => {
  //   meshList.value = [{ text: '整体', name: 'all' }, ...val.meshList]
  //   updateSelectedMesh(selectMeshName.value)
  // })

  getCanvas3DInstanceOnMitt((val) => {
    world = val.world
    posUtils = val.posUtils
    materialUtils = val.materialUtils
  })
})

/** 监听选择的 Mesh 名称 */
watch(selectMeshName, (newVal) => {
  updateSelectedMesh(newVal)
})

// 节流函数，用于减少频繁调用
const throttledUpdate = throttle((type, v) => {
  if (!selectMesh) return
  switch (type) {
    case 'width':
      posUtils.updateWidth(selectMesh, v)
      break
    case 'height':
      posUtils.updateHeight(selectMesh, v)
      break
    case 'depth':
      posUtils.updateWeight(selectMesh, v)
      break
  }
}, 100)

const updateWidth = (v) => throttledUpdate('width', v)
const updateHeight = (v) => throttledUpdate('height', v)
const updateWeight = (v) => throttledUpdate('depth', v)

const refreshCanvas = throttle((v, e) => {
  if (v == 'scene') {
    sceneColor.value = e
    canvasBgColor(sceneColor.value)
  }
})

// 改变材质
const changeMaterial = (key) => {
  const path = materialPaths[key] || null
  if (path) materialUtils.updateMaterialWithModel(path)
}

// 改变模型
const changeModel = (key) => {
  if (!world) {
    console.warn('World is not initialized')
    return
  }
  const path = modelPaths[key] || null
  console.log(path)
  if (path) world.loadModel([path])
}

materialChangeOnMitt((val) => {
  if (!selectMesh) return
  materialUtils.updateModelMaterialWithCanvas(val)
})

tabChange3DOnMitt((val) => {
  selectMeshName.value = val.name
})
</script>

<style lang="scss" scoped>
/* 为图片添加真正的球体效果 */
.img-3d {
  position: relative;
  border-radius: 50%; /* 保证图片为圆形 */
  box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);

  filter: brightness(1.1); /* 增强亮度 */
}
</style>
