<template>
  <div>
    <div
      class="bottom-0 fixed h-[58px] bg-white flex items-center z-[50] w-full"
      v-show="!tabName.includes('3D')"
    >
      <template v-if="!selectedObj && !canvasSizeFlag">
        <div
          class="h-full flex justify-around items-center overflow-x-scroll w-full hide-scrollbar"
        >
          <div class="itemC">
            <i
              @click="canvasSizeFlag = true"
              class="icon-[icon-park-outline--file-addition] text-stone-800 text-2xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 新建 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('addText')"
              class="icon-[icon-park-outline--text-recognition] text-stone-800 text-2xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 文字 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('addPic')"
              class="icon-[icon-park-outline--add-picture] text-stone-800 text-2xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 图片 </span>
          </div>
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
          <div class="itemC">
            <i
              @click="
                openSelect(defaultIcons[4].type, defaultIcons[4].popoverArray)
              "
              class="icon-[icon-park-outline--download-one] text-stone-800 text-[26px] w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 下载 </span>
          </div>
        </div>
      </template>
      <template v-if="canvasSizeFlag">
        <div class="flex justify-around items-center w-full">
          <MyInputNumber
            v-model="canvasSize.width"
            :pendAttr="[
              { pend: 'pre', value: '宽' },
              { pend: 'after', value: 'mm' }
            ]"
            :precision="0"
            :min="10"
            :max="99999"
          />
          <MyInputNumber
            v-model="canvasSize.height"
            :pendAttr="[
              { pend: 'pre', value: '高' },
              { pend: 'after', value: 'mm' }
            ]"
            :precision="0"
            :min="10"
            :max="99999"
          />
          <div
            class="border border-solid border-stone-300 rounded-[7px] text-xs h-[28px] flex justify-center items-center w-[50px] cursor-pointer text-gray-500"
            @click.capture.stop.prevent="changeCanvasSize"
          >
            确认
          </div>
        </div>
      </template>

      <template v-if="selectedObjType && selectedObjType.includes('text')">
        <div
          class="h-full flex items-center justify-start"
          style="overflow-x: auto"
        >
          <div class="itemC">
            <i
              @click="openSelect(textIcons[0].type, textIcons[0].popoverArray)"
              class="icon-[icon-park-outline--font-size] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 字体 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('bold')"
              class="icon-[icon-park-outline--text-bold] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 加粗 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('italic')"
              class="icon-[icon-park-outline--text-italic] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 斜体 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('splitByGrapheme')"
              class="icon-[icon-park-outline--text-rotation-none] text-stone-800 text-[22px] w-[50px] mt-[2px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 横向 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('underline')"
              class="icon-[icon-park-outline--text-underline] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 下划线 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('linethrough')"
              class="icon-[icon-park-outline--strikethrough] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 删除线 </span>
          </div>
          <!-- <div class="itemC"><i @click="ratioObjCanvas('w')" class="icon-[icon-park-outline--fullwidth] text-stone-800 text-xl w-[50px]"></i></div>
          <div class="itemC"><i @click="ratioObjCanvas('h')" class="icon-[icon-park-outline--auto-height-one] text-stone-800 text-xl w-[50px]"></i></div> -->
          <div class="itemC">
            <i
              @click="iconClickMitt('clipRect')"
              class="icon-[icon-park-outline--tailoring] text-stone-800 text-xl w-[50px]"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 裁剪 </span>
          </div>
          <div class="itemC">
            <i
              @click="openSelect(layersIcons.type, layersIcons.popoverArray)"
              :class="layersIcons.icon + ' text-stone-800 text-x w-[50px]'"
              :dropdownItems="layersIcons.popoverArray"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 图层 </span>
          </div>
          <div class="itemC">
            <i
              @click="openSelect(alignIcons.type, alignIcons.popoverArray)"
              :class="alignIcons.icon + ' text-stone-800 text-x w-[50px]'"
              :dropdownItems="layersIcons.popoverArray"
            ></i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 对齐 </span>
          </div>
          <div class="itemC ml-2 pr-3">
            <i
              class="icon-[icon-park-outline--background-color] text-stone-800 text-[20px block"
            >
              <el-color-picker
                class="mt-2"
                v-model="selectedObj.fill"
                @keydown.capture.stop
                show-alpha
                @active-change="(e) => changeColor(e)"
              />
            </i>
            <span class="text-[10px] text-[#a7a7a7] pt-1"> 颜色 </span>
          </div>
        </div>
      </template>

      <template v-if="selectedObjType && selectedObjType.includes('image')">
        <div
          class="h-full flex justify-around items-center overflow-x-scroll w-full"
        >
          <div class="itemC">
            <i
              @click="iconClickMitt('AIPic')"
              class="icon-[mingcute--airbnb-line] text-stone-800 text-xl w-[50px]"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> AI抠图 </span>
          </div>
          <div class="itemC">
            <i
              @click="ratioObjCanvas('w')"
              class="icon-[icon-park-outline--fullwidth] text-stone-800 text-xl w-[50px]"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> 横向最大 </span>
          </div>
          <div class="itemC">
            <i
              @click="ratioObjCanvas('h')"
              class="icon-[icon-park-outline--auto-height-one] text-stone-800 text-xl w-[50px]"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> 纵向最大 </span>
          </div>
          <div class="itemC">
            <i
              @click="iconClickMitt('clipRect')"
              class="icon-[icon-park-outline--tailoring] text-stone-800 text-xl w-[50px]"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> 裁剪 </span>
          </div>
          <div class="itemC">
            <i
              @click="openSelect(layersIcons.type, layersIcons.popoverArray)"
              :class="layersIcons.icon + ' text-stone-800 text-x w-[50px]'"
              :dropdownItems="layersIcons.popoverArray"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> 图层 </span>
          </div>
          <div class="itemC">
            <i
              @click="openSelect(alignIcons.type, alignIcons.popoverArray)"
              :class="alignIcons.icon + ' text-stone-800 text-x w-[50px]'"
              :dropdownItems="layersIcons.popoverArray"
            ></i
            ><span class="text-[10px] text-[#a7a7a7] pt-1"> 对齐 </span>
          </div>
        </div>
      </template>
    </div>

    <MobileSelect
      :columns="mobileSelectList"
      v-model="mobileSelectVal"
      v-if="mobileSelectFlag"
      :item-width="mobileSelectWidth"
    ></MobileSelect>

    <MobileMenu3d v-show="tabName.includes('3D')"></MobileMenu3d>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, onBeforeUnmount } from 'vue'

import ColorPicker from '@/components/drawComponents/ColorPicker/index.vue'
import MyInputNumber from '@/components/drawComponents/InputNumber/index.vue'
import MobileSelect from '@/components/draw2d/MobileSelect/index.vue'
import MobileMenu3d from '@/components/draw3d/MobileMenu/index.vue'

import { defaultIcons } from '@/components/drawComponents/attr.js'
import { ratioObjCanvas } from '@/utils/draw2d/FullyObjCanvas.js'
import { layersIcons } from '@/components/drawComponents/attr.js'
import { alignIcons } from '@/components/drawComponents/attr.js'
import { textIcons } from '@/components/drawComponents/attr.js'
import {
  canvasOnMitt,
  delObjMittOnMitt,
  iconClickMitt,
  layersOnMitt,
  selectBtMitt,
  tabChangeOnMitt
} from '@/utils/draw2d/Emitter.js'

const tabName = ref('2D')
const canvasSize = reactive({ width: 0, height: 0 })
const canvasSizeFlag = ref(false)
const selectedObj = ref(null)
const selectedObjType = ref(null)
const mobileSelectList = ref([])
const mobileSelectVal = ref()
const mobileSelectFlag = ref(false)
const mobileSelectWidth = ref(0)
const mobileSelectType = ref()
let fabricCanvas, workspace

onMounted(() => {
  canvasOnMitt((val) => {
    fabricCanvas = val.canvas
    workspace = val.workspace
  })

  layersOnMitt((val) => {
    selectedObj.value = fabricCanvas?.getActiveObject()
    selectedObjType.value = selectedObj.value?.type
  })

  tabChangeOnMitt((val) => {
    tabName.value = val
  })
  window.addEventListener('touchend', (e) => {
    if (e.target.tagName === 'CANVAS') {
      closeSelect()
    }
  })

  window.addEventListener('mousedown', (e) => {
    if (e.target.tagName === 'CANVAS') {
      closeSelect()
    }
  })
})

watch(mobileSelectVal, (newVal) => {
  selectBtMitt({ type: mobileSelectType.value, value: newVal })
  closeSelect()
})

const openSelect = (type, list) => {
  console.log(type, list)
  mobileSelectType.value = type[1]
  switch (type[1]) {
    case 'fontFamily':
      mobileSelectList.value = list
      mobileSelectWidth.value = 120
      break
    default:
      mobileSelectList.value = list
      mobileSelectWidth.value = 80
      break
  }
  mobileSelectFlag.value = true
}

const closeSelect = () => {
  canvasSizeFlag.value = false
  mobileSelectFlag.value = false
}

delObjMittOnMitt((val) => {
  closeSelect()
  selectedObjType.value = null
  selectedObj.value = null
})

const changeColor = async (e) => {
  switch (selectedObjType.value) {
    case 'textbox':
      selectedObj.value.set('fill', e)
      selectedObj.value.set('stroke', e)
      selectedObj.value.setCoords()
      break
    default:
      break
  }

  fabricCanvas.renderAll()
}

const changeCanvasSize = () => {
  if (!canvasSizeFlag.value) return

  if (!canvasSize.width || !canvasSize.height) return

  workspace.setSize(canvasSize.width, canvasSize.height)

  canvasSizeFlag.value = false
}

onBeforeUnmount(() => {
  // 清理选中的对象，重置状态
  selectedObj.value = null
  selectedObjType.value = null
  mobileSelectFlag.value = false
  mobileSelectVal.value = null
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

/* 在你的 CSS 文件中添加这个类 */
.hide-scrollbar {
  scrollbar-width: none; /* Firefox 隐藏滚动条 */
}

.hide-scrollbar::-webkit-scrollbar {
  display: none; /* Chrome 和 Safari 隐藏滚动条 */
}
</style>
