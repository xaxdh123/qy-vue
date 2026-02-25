<template>
  <div class="z-10 box" v-if="!isMobile">
    <el-button
      round
      class="m-6 card-btn"
      @click="shouldSubShow = true"
      v-if="!shouldSubShow"
    >
      <span class="card-btn-font">参数调整</span>
    </el-button>

    <div class="card-box" v-if="shouldSubShow">
      <div>
        <el-tabs
          v-model="activeObj"
          type="card"
          ref="tabRef"
          @tab-click="tabChange"
          class="mt-6"
        >
          <el-tab-pane
            label="画布"
            name="canvasTab"
            key="canvasTab"
            class="flex flex-wrap"
            v-if="!threeEditing"
          >
            <div class="card-box-tabPane-item flex flex-col ml-2">
              <span :class="cardTitleStyle"> 尺寸 </span>
              <div class="mt-2">
                <MyInputNumber
                  style="width: 120px; height: 30px"
                  v-model="finalCanvas.width"
                  :pendAttr="[
                    { pend: 'pre', value: '宽' },
                    { pend: 'after', value: 'mm' }
                  ]"
                  :precision="0"
                  :min="10"
                  :max="99999"
                />
                <MyInputNumber
                  class="ml-2"
                  style="width: 120px; height: 30px"
                  v-model="finalCanvas.height"
                  :pendAttr="[
                    { pend: 'pre', value: '高' },
                    { pend: 'after', value: 'mm' }
                  ]"
                  :precision="0"
                  :min="10"
                  :max="99999"
                />
                <button
                  @click="updateCanvasSize()"
                  class="h-[30px] w-[60px] border-solid border border-[#dcdfe6] bg-white ml-2 rounded-[7px] text-xs text-gray-600 hover:text-white hover:bg-[#77b86d] hover:border-none cursor-pointer transition-all duration-300"
                >
                  确认
                </button>
              </div>
              <div :class="cardTitleStyle">
                <div>
                  <div class="font-bold mb-2">画布颜色</div>
                  <ColorPicker :type="['color']" />
                </div>
              </div>
              <!-- <div class="mt-4">
                <div class="text-xs font-bold mb-1">
                  相交检测
                </div>
                <el-switch class="block w-1/12" v-model="intersectFlag" @change="(e)=>updateIntersect(e)" />
              </div> -->
              <!-- <div class="mt-2 flex justify-start items-center ">
              <div>
                    <span class="text-xs font-bold mt-4">
                      辅助线
                    </span>
                    <el-switch class="block w-1/12 ml-2" v-model="aligningGuidelinesButton" @change="(e)=>updateAlGuide(e)" />
                  </div>
              <div class="ml-6">
              <div>
                    <span class="text-xs font-bold mt-4">
                      相交检测
                    </span>
                    <el-switch class="block w-1/12 ml-2" v-model="intersectFlag" @change="(e)=>updateIntersect(e)" />
                  </div>

              </div> -->
              <span :class="cardTitleStyle"> 其他 </span>
              <div class="mt-2 flex justify-start items-center text-xs">
                <!-- <button @click="fullyObjCanvas()" class=" h-[25px] w-[50px] bg-slate-200 cursor-pointer border-none rounded-[3px] text-xs text-gray-500 hover:text-[#77b86d]">
                  铺满
                </button> -->
                <button
                  @click="clearCanvas()"
                  class="h-[30px] w-[80px] border-solid border border-[#dcdfe6] bg-white rounded-[7px] text-xs text-gray-600 hover:text-white hover:bg-[#77b86d] cursor-pointer transition-all duration-300"
                >
                  清空画布
                </button>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane
            label="场景"
            name="canvas3D"
            key="canvasTab"
            class="flex flex-wrap"
            id="canvas3DTab"
          >
            <div class="card-box-tabPane-item mt-4 flex flex-col ml-2">
              <card3></card3>
            </div>
          </el-tab-pane>

          <template v-if="!threeEditing">
            <el-tab-pane
              v-for="(item, index) in editableTabs"
              :label="item.name"
              :key="index"
              :name="item.name"
              class="flex flex-col ml-[10px]"
            >
              <span :class="cardTitleStyle"> 描边 </span>
              <div class="mt-2 flex">
                <MyInputNumber
                  style="width: 120px; height: 30px"
                  v-if="item.type != 'image'"
                  v-model="item.strokeWidth"
                  :pendAttr="[
                    { pend: 'pre', value: '宽度' },
                    { pend: 'after', value: 'px' }
                  ]"
                  :precision="1"
                  :step="0.1"
                  :min="0"
                  :max="99999"
                  @change="(e) => refreshCanvas('strokeWidth', e)"
                />
                <MyInputNumber
                  style="width: 120px; height: 30px"
                  v-if="item.type == 'image'"
                  v-model="item.imageStrokeWidth"
                  :pendAttr="[
                    { pend: 'pre', value: '宽度' },
                    { pend: 'after', value: 'px' }
                  ]"
                  :precision="0"
                  :step="1"
                  :min="0"
                  :max="99999"
                  @change="(e) => refreshCanvas('strokeWidth', e)"
                />
                <!-- <MyInputNumber
                  style="width: 120px; height: 30px"
                  class="ml-4 mr-4"
                  v-model="item.shadow.blur"
                  :pendAttr="[
                    { pend: 'pre', value: '阴影' },
                    { pend: 'after', value: 'px' }
                  ]"
                  :precision="1"
                  :step="0.1"
                  :min="0"
                  :max="99999"
                  @change="(e) => refreshCanvas('shadow', e)"
                /> -->
                <div class="-mt-[0.5] ml-2">
                  <el-color-picker
                    v-model="item.stroke"
                    v-if="item.type != 'image'"
                    @keydown.capture.stop
                    show-alpha
                    @active-change="(e) => refreshCanvas('stroke', e)"
                  />
                  <el-color-picker
                    v-model="item.imageStroke"
                    v-if="item.type == 'image'"
                    @keydown.capture.stop
                    show-alpha
                    @active-change="(e) => refreshCanvas('stroke', e)"
                  />
                </div>
              </div>

              <div class="flex">
                <div class="flex flex-col w-3/12" v-if="item.type != 'image'">
                  <span :class="cardTitleStyle"> 背景颜色 </span>
                  <div class="mt-2">
                    <el-color-picker
                      v-model="item.fill"
                      @keydown.capture.stop
                      show-alpha
                      @active-change="(e) => refreshCanvas('fill', e)"
                    />
                  </div>
                </div>
              </div>

              <div class="flex">
                <div class="flex flex-col w-2/4">
                  <span :class="cardTitleStyle"> 透明度 </span>
                  <el-slider
                    class="mt-2"
                    :min="0"
                    :max="100"
                    v-model="item.opacityNumber"
                    @input="(e) => refreshCanvas('opacity', e)"
                  />
                </div>
              </div>

              <span :class="cardTitleStyle" v-if="item.text != undefined">
                字体
              </span>

              <div class="mt-2 flex" v-if="item.text != undefined">
                <Selector
                  style="width: 120px; height: 30px"
                  placement="bottom"
                  @keydown.capture.stop
                  :type="textIcons[0].type"
                  :value="item.fontFamily"
                  :popoverArray="textIcons[0].popoverArray"
                />
                <!-- <div>
                  <MyInputNumber style="width: 103px;" class="ml-1.5" v-model="item.fontSize" :pendAttr="[{ pend: 'pre', value: '字号' },{ pend: 'after', value: 'px' }]" :precision="0" :min="0" :max="99999" @change="(e)=>refreshCanvas('fontSize',e)" />
                  <MyInputNumber style="width: 103px;" class="ml-1.5" v-model="item.charSpacing" :pendAttr="[{ pend: 'pre', value: '间距' },{ pend: 'after', value: 'px' }]" :precision="0" :min="0" :max="99999" @change="(e)=>refreshCanvas('charSpacing',e)" />
                </div> -->
              </div>

              <span :class="cardTitleStyle" v-if="item.text != undefined">
                文本
              </span>

              <div class="mt-2 w-10/12" v-if="item.text != undefined">
                <el-input
                  v-model="item.text"
                  @keydown.capture.stop
                  :autosize="{ minRows: 2, maxRows: 3 }"
                  style="width: 100%; height: 30px"
                  placeholder="请输入你的内容"
                  @input.="(e) => refreshCanvas('text', e)"
                />
              </div>

              <span :class="cardTitleStyle"> 其他 </span>

              <div class="mt-2 buttonGroup flex flex-wrap">
                <FToolTip content="竖排文本" v-if="item.text != undefined">
                  <el-button
                    @click="iconClickMitt('splitByGrapheme')"
                    class="w-[50px] h-[40px] mb-3"
                    :disabled="item.text == undefined"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--auto-line-width]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="文本加粗" v-if="item.text != undefined">
                  <el-button
                    @click="iconClickMitt('bold')"
                    class="w-[50px] h-[40px] mb-3"
                    :disabled="item.text == undefined"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--text-bold]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="文本斜体" v-if="item.text != undefined">
                  <el-button
                    @click="iconClickMitt('italic')"
                    class="w-[50px] h-[40px] mb-3"
                    :disabled="item.text == undefined"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--text-italic]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="文本下划线" v-if="item.text != undefined">
                  <el-button
                    @click="iconClickMitt('underline')"
                    class="w-[50px] h-[40px] mb-3"
                    :disabled="item.text == undefined"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--text-underline]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="删除线" v-if="item.text != undefined">
                  <el-button
                    @click="iconClickMitt('linethrough')"
                    class="w-[50px] h-[40px] mb-3"
                    :disabled="item.text == undefined"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--strikethrough]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="裁剪">
                  <el-button
                    @click="iconClickMitt('clipRect')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--tailoring]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="水平翻转">
                  <el-button
                    @click="refreshCanvas('horFlip')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--flip-horizontally]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="垂直翻转">
                  <el-button
                    @click="refreshCanvas('verFlip')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--flip-vertically]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="AI抠图" v-if="item.type == 'image'">
                  <el-button
                    @click="iconClickMitt('AIPic')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="['icon-[mingcute--airbnb-line]', cardItemStyle]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="等比宽" v-if="!item.text">
                  <el-button
                    @click="ratioObjCanvas('w')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--fullwidth]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="等比高" v-if="!item.text">
                  <el-button
                    @click="ratioObjCanvas('h')"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--auto-height-one]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
                <FToolTip content="对齐方式">
                  <el-button class="w-[50px] h-[40px] mb-3">
                    <DropDownSelector
                      :size="'small'"
                      :type="alignIcons.type"
                      :content="alignIcons.content"
                      :icon="alignIcons.icon"
                      :selectedIcon="alignIcons.selectedIcon"
                      :altText="alignIcons.altText"
                      :dropdownItems="alignIcons.popoverArray"
                    />
                  </el-button>
                </FToolTip>
                <FToolTip content="图层">
                  <el-button class="w-[50px] h-[40px] mb-3">
                    <DropDownSelector
                      :size="'small'"
                      :type="layersIcons.type"
                      :content="layersIcons.content"
                      :icon="layersIcons.icon"
                      :selectedIcon="layersIcons.selectedIcon"
                      :altText="layersIcons.altText"
                      :dropdownItems="layersIcons.popoverArray"
                    />
                  </el-button>
                </FToolTip>
                <FToolTip content="删除" v-if="!isMobile">
                  <el-button
                    @click="delObjMitt()"
                    class="w-[50px] h-[40px] mb-3"
                  >
                    <i
                      :class="[
                        'icon-[icon-park-outline--delete]',
                        cardItemStyle
                      ]"
                    ></i>
                  </el-button>
                </FToolTip>
              </div>
            </el-tab-pane>
          </template>
        </el-tabs>
      </div>
    </div>
  </div>
</template>
<script setup>
import { onMounted, ref, watch } from 'vue'

import card3 from '@/components/draw3d/Card/index.vue'
import Selector from '@/components/drawComponents/Selector/index.vue'
import DropDownSelector from '@/components/drawComponents/DropDown/index.vue'
import ColorPicker from '@/components/drawComponents/ColorPicker/index.vue'
import FToolTip from '@/components/drawComponents/ToolTip/index.vue'
import MyInputNumber from '@/components/drawComponents/InputNumber/index.vue'
import MSlider from '@/components/drawComponents/Slider/index.vue'

import { textIcons } from '@/components/drawComponents/attr.js'
import { layersIcons } from '@/components/drawComponents/attr.js'
import { alignIcons } from '@/components/drawComponents/attr.js'
import { throttle } from 'lodash-es'
import { strokeImage } from '@/utils/draw2d/ImageUtils.js'
import {
  fullyObjCanvas,
  ratioObjCanvas
} from '@/utils/draw2d/FullyObjCanvas.js'
import {
  cardTitleStyle,
  cardItemStyle
} from '@/components/drawComponents/setting'
import {
  canvasOnMitt,
  sizeChangeOnMitt,
  widthOnMitt,
  layersOnMitt,
  tabChangeOnMitt,
  iconClickMitt,
  delObjMitt
} from '@/utils/draw2d/Emitter.js'

let shouldSubShow = ref(true)
let fabricCanvas
let activeObj = ref()
let workspace
let editableTabs = ref([])
let finalCanvas = ref({
  width: 0,
  height: 0
})

let aligningGuidelinesButton = ref(false)
let intersectFlag = ref(false)
let localCanvas
let isMobile = ref(false)
let sketchpad = null
let isCardClose = ref(false)
let tabRef = ref(null)
let threeEditing = ref(false)
let canvas3DTab

onMounted(() => {
  activeObj.value = 'canvasTab'
  // gsap.config({ force3D: true })
  // gsap.ticker.fps(120)

  canvasOnMitt((val) => {
    fabricCanvas = val.canvas
    workspace = val.workspace
    sketchpad = val.sketchpad
  })

  sizeChangeOnMitt((val) => {
    finalCanvas.value.width = val.width
    finalCanvas.value.height = val.height
    localCanvas = val
  })

  widthOnMitt((val) => {
    isMobile.value = val
  })

  // tab标签页的开关
  tabChangeOnMitt((val) => {
    if (val.includes('2D')) {
      activeObj.value = 'canvasTab'
      threeEditing.value = false
    } else if (val.includes('3D')) {
      activeObj.value = 'canvas3D'
      threeEditing.value = true
    }
  })

  layersOnMitt((val) => {
    if (threeEditing.value) return
    activeObj.value = 'canvasTab'
    editableTabs.value = val

    const activeObject = fabricCanvas?.getActiveObject()

    if (!activeObject) return

    /**
     * 几种常见情况
     * 1.没有选中任何元素 ， tab 指向画布
     * 2.选中了多个元素 ， tab 指向画布
     * 3.选中了合并后的元素 ， tab 指向合并的元素
     * 4.选中单一元素 ， tab 指向选中的元素
     */
    if (!activeObject._objects || activeObject.customGroup) {
      activeObj.value = fabricCanvas.getActiveObject().name
    }
  })
})

watch(
  () => threeEditing.value,
  (val) => {
    // 在移动端直接返回，避免不必要的操作
    if (isMobile.value) return

    nextTick(() => {
      const canvas3DElement = document.getElementById('tab-canvas3D')
      if (!canvas3DElement) return

      canvas3DElement.style.display = val ? '' : 'none'
    })
  },
  { immediate: true }
)

const tabChange = (tab, event) => {
  if (!fabricCanvas) {
    return
  }

  // 获取当前点击的tabname
  let beforeTabId = event.target.getAttribute('id')
  let tabName = beforeTabId.split('-')[1]

  // 查找对象并设置为活动对象
  const targetObject = fabricCanvas.getObjects().find((item) => {
    return item.name === tabName
  })

  if (targetObject) {
    fabricCanvas.setActiveObject(targetObject)
  } else {
    fabricCanvas.discardActiveObject()
  }
  fabricCanvas.requestRenderAll()
}

const refreshCanvas = throttle(async (type = 'input', e) => {
  let activeObject = fabricCanvas.getActiveObject()
  if (!activeObject) return

  let index = editableTabs.value.findIndex(
    (item) => item.name === activeObject.name
  )

  if (index === -1) return

  const obj = editableTabs.value[index]

  // 单独更新 shadow 的方法
  const updateShadow = (color, blur) => {
    obj.set('shadow', { color, blur }).setCoords()
  }

  switch (type) {
    case 'fontSize':
    case 'charSpacing':
      obj.set(type, e)
      break

    case 'fill':
      obj.set('fill', e)
      break

    case 'verFlip':
      obj.set('flipY', !activeObject.flipY)
      break

    case 'horFlip':
      obj.set('flipX', !activeObject.flipX)
      break

    case 'stroke':
      if (obj.type === 'image') {
        const url = await strokeImage(activeObject, e, obj.imageStrokeWidth)
        activeObject.set('imageStroke', e)
        activeObject.setSrc(url)
        activeObject.dirty = true
        break
      }
      obj.set('stroke', e)
      break

    case 'strokeWidth':
      if (obj.type == 'image') {
        const url = await strokeImage(activeObject, obj.imageStroke, e)
        activeObject.set('imageStrokeWidth', e)
        activeObject.setSrc(url)
        activeObject.dirty = true
        break
      }
      activeObject.dirty = true
      obj.set('strokeWidth', e)
      break

    case 'opacity':
      let opacity = e / 100
      obj.set({ opacity, opacityNumber: e })
      break

    case 'text':
      obj.set('text', e)
      activeObject.dirty = true
      break

    case 'hor':
      obj.set('flipY', !activeObject.flipY)
      break

    case 'ver':
      obj.set('flipX', !activeObject.flipX)
      break

    case 'shadow':
      updateShadow(obj.stroke, e)
      break

    default:
      break
  }

  obj.setCoords()
  sketchpad.getLayers()
  fabricCanvas.requestRenderAll()
}, 100)

const updateCanvasSize = () => {
  const { width, height } = finalCanvas.value

  // 如果宽高无效，则使用本地画布尺寸
  if (!width || width <= 0 || !height || height <= 0) {
    finalCanvas.value.width = localCanvas.width
    finalCanvas.value.height = localCanvas.height
    return
  }

  workspace.setSize(width, height)
}

// const updateAlGuide = (e) => {
//   eventEmitter.emit('updateAlGuide', e)
// }
const clearCanvas = () => {
  workspace.clear()
}
</script>

<style scoped lang="scss">
.card-btn {
  height: 140px;
  width: 40px;
  position: absolute;
  right: 0px;
  top: 0px;
  z-index: 4;
}

.card-btn-font {
  writing-mode: vertical-rl;
  letter-spacing: 5px;
  font-size: 14px;
}

.card-box {
  height: 700px;
  width: 365px;
  margin: 40px;
  background-color: #ffffff;
  position: absolute;
  z-index: 9;
  border-radius: 20px;
  box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
  will-change: transform transform;
  ::v-deep .el-tabs__item.is-active {
    border-bottom: 2px solid white;
  }

  ::v-deep .el-divider--horizontal {
    margin: 5px 0px;
  }

  ::v-deep .el-tabs__item {
    width: 65px;
    font-size: 14px;
    height: 35px;
    border: none;
    border-radius: 15px;
  }

  ::v-deep .el-tabs__item.is-active {
    border: none;
    background-color: #77b86d;
    color: white;
    box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
  }

  ::v-deep .el-tabs__nav-scroll {
    overflow-x: auto;
    border: none;
    width: 100%;
  }

  ::v-deep .el-tabs__nav {
    border: none;
  }

  ::v-deep .el-tabs {
    margin-top: 20px;
    margin-left: 3px;
  }

  ::v-deep .el-tabs__nav-wrap {
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tabs__nav-scroll::-webkit-scrollbar {
    display: none;
  }

  ::v-deep .el-tabs__header {
    margin: 0;
    height: 30px;
    border: none;
  }

  ::v-deep .el-tabs__nav-prev {
    height: 30px;
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tabs__nav-next {
    height: 30px;
    display: flex;
    align-items: center;
  }

  ::v-deep .el-tab-pane {
    margin-top: 5px;
  }
}

.buttonGroup {
  :deep(.el-button) {
    border: none;
    margin-left: -2px;
  }
}

.box {
  user-select: none;
  -webkit-user-drag: none;
}

@media only screen and (max-width: 600px) {
  .card-box {
    position: fixed;
    width: 100%;
    bottom: 350px;
    z-index: 3;
  }
  .card-btn {
    width: 20px;
    height: 90px;
    margin: 10px;
    left: 0;
    top: 100px;
  }
  .card-btn-font {
    font-size: 12px;
    letter-spacing: 2px;
  }
  .cardFooter {
    position: relative;
    top: 15px;
    left: 15px;
  }
}
.unitTab {
  font-size: 11px;
  margin-left: 85%;
  color: #909399;
}
</style>

<style lang="scss">
::v-deep .el-input__wrapper {
  border-radius: 7px;
}
.el-textarea {
  /*滚动条整体部分*/
  .el-textarea__inner::-webkit-scrollbar {
    width: 7px;
    height: 7px;
  }
  /*滚动条的轨道*/
  .el-textarea__inner::-webkit-scrollbar-track {
    background-color: #ffffff;
  }
  /*滚动条里面的小方块，能向上向下移动*/
  .el-textarea__inner::-webkit-scrollbar-thumb {
    background-color: rgba(144, 147, 153, 0.3);
    border-radius: 5px;
    border: 1px solid #f1f1f1;
    box-shadow: inset 0 0 6px rgba(0, 0, 0, 0.1);
  }
  .el-textarea__inner::-webkit-scrollbar-thumb:hover {
    background-color: rgba(144, 147, 153, 0.3);
  }
  .el-textarea__inner::-webkit-scrollbar-thumb:active {
    background-color: rgba(144, 147, 153, 0.3);
  }
  /*边角，即两个滚动条的交汇处*/
  .el-textarea__inner::-webkit-scrollbar-corner {
    background-color: #ffffff;
  }
}

.disNone {
  display: none;
}
</style>
