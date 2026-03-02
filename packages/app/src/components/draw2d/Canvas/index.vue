<template>
  <div
    ref="canvasContainer"
    @drop="handleFilesFromDesktop"
    id="workspace"
    class="w-full h-full"
  >
    <canvas id="fabricCanvas" ref="fabricCanvasContainer"></canvas>
  </div>

  <input
    type="file"
    id="fileInput"
    accept="image/*"
    @dragover.prevent
    ref="fileInput"
    @change="onFileChange"
    style="display: none"
  />
</template>

<script setup>
import { onMounted, ref } from 'vue'
import {
  canvasMitt,
  iconClickOnMitt,
  startLoadingTask,
  stopLoadingTask
} from '@/utils/draw2d/Emitter.js'
import WorkSpace from '@/utils/draw2d/WorkSpace.js'
import { convertToWebP } from '@/utils/draw2d/ImageUtils.js'
import { cutImg } from '@/utils/cutImg/CutImgApi'
import { materialChangeMitt } from '@/utils/draw3d/Emitter'
import { objFindScale } from '@/utils/draw2d/Utils'

const canvasContainer = ref()
const fabricCanvasContainer = ref()
const fileInput = ref()
let fabricCanvas = null
let workspaceUtil = null

onMounted(() => {
  initializeCanvas()
  initializeListeners()
})

// 初始化画布
const initializeCanvas = () => {
  fabricCanvas = new fabric.Canvas('fabricCanvas', {
    selection: false,
    fireRightClick: true,
    stopContextMenu: true,
    selectionBorderColor: 'rgba(100 ,200, 255, 1)',
    selectionColor: 'rgba(210 ,240, 255, 0.5)',
    uniformScaling: true,
    enableRetinaScaling: true,
    preserveObjectStacking: true,
    controlsAboveOverlay: true
  })

  // Fabric.js 优化设置
  fabricCanvas.isEvented = true
  fabric.perfLimitSizeTotal = 25000000
  fabric.maxCacheSideLimit = 50000
  fabric.objectCaching = false
  fabric.Object.prototype.objectCaching = false
  fabric.Object.NUM_FRACTION_DIGITS = 10 // 保留10位小数
  fabric.Image.prototype.strokeWidth = 0

  workspaceUtil = new WorkSpace(fabricCanvas)

  setTimeout(() => {
    canvasMitt({
      canvas: fabricCanvas,
      workspace: workspaceUtil,
      sketchpad: workspaceUtil.sketchPad
    })
    stopLoadingTask()
  }, 1500)
}

// 初始化事件监听
const initializeListeners = () => {
  document.addEventListener('keyup', updateLayers)
  fabricCanvas.on('mouse:up', () => {
    updateCanvasToModel()
    updateLayers()
  })

  fabricCanvas.on('object:added', (obj) => {
    const target = obj.target
    const validTypes = ['path', 'line', 'rect', 'polygon', 'circle', 'triangle']

    if (validTypes.includes(target.type)) return

    let scale = objFindScale(target.width, target.height)
    target.scaleX = scale
    target.scaleY = scale
  })

  document.addEventListener('touchstart', disableSelection)
  document.addEventListener('touchend', disableSelection)

  // 监听图标点击事件
  iconClickOnMitt(handleIconClick)
}

// 更新图层和模型
const updateLayers = () => {
  workspaceUtil.sketchPad.getLayers()
  fabricCanvas.requestRenderAll()
}

const updateCanvasToModel = () => {
  workspaceUtil.saveUtils.getDataUrl().then(materialChangeMitt)
}

// 处理图标单击事件
const handleIconClick = (power) => {
  switch (power) {
    case 'undo':
      workspaceUtil.historyUtil.undo()
      break
    case 'redo':
      workspaceUtil.historyUtil.redo()
      break
    case 'addPic':
      if (fileInput.value) fileInput.value.click()
      break
    case 'addText':
      workspaceUtil.drawObjects.draw('text')
      break
    case 'clipRect':
      workspaceUtil.clipImage.addClipPathToImage('rect')
      break
    case 'AIPic':
      cutImg(fabricCanvas)
      break
    default:
      break
  }
  fabricCanvas.requestRenderAll()
}

// 禁用画布的选择
const disableSelection = () => {
  fabricCanvas.selection = false
  updateLayers()
}

// 处理文件拖拽
const handleFilesFromDesktop = (e) => {
  workspaceUtil.draggingObjects.handleFilesFromDesktop(e)
}

// 处理文件上传
const onFileChange = async (e) => {
  const file = e.target.files[0]

  if (file && file.type.startsWith('application/json')) {
    startLoadingTask()
    await workspaceUtil.loadCanvasUtils.loadJSON(file).then(() => {
      fabricCanvas.requestRenderAll()
      console.log('加载成功', fabricCanvas)
      updateLayers()
      stopLoadingTask()
    })
    return
  }

  if (file && file.type.startsWith('image/svg')) {
    startLoadingTask()
    await workspaceUtil.loadCanvasUtils.loadSVG(file).then(() => {
      fabricCanvas.requestRenderAll()
      updateLayers()
      stopLoadingTask()
    })
    return
  }

  if (file && file.type.startsWith('image/')) {
    startLoadingTask()
    const dataUrl = await convertToWebP(file)
    fabric.Image.fromURL(
      dataUrl,
      (img) => {
        img.originName = '图片'
        fabricCanvas.add(img)
        fabricCanvas.requestRenderAll()
        updateLayers()
        stopLoadingTask()
      },
      { crossOrigin: 'anonymous' }
    )
  }
}
</script>

<style scoped>
#workspace {
  width: 100%;
  height: 100%;
  box-shadow: 0px 0px 6px rgba(0, 0, 0, 0.12);
}
</style>
