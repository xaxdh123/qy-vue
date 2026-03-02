<template>
  <div class="pb-container h-[720px]" v-loading="!showImg">
    <div class="w-full flex items-center justify-center" v-if="showImg">
      <el-image
        title="点击进行放大预览"
        fit="contain"
        style=" background: #fff"
        :preview-src-list="[showImg]"
        :src="showImg"
        :preview-teleported="true"
        :z-index="9999"
      />
    </div>
    <CanvasView
     style="display: none;background: #fff;"
      ref="canvasViewRef"
      :width="canvasWidth"
      :height="canvasHeight"
      @draw="onDraw"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, nextTick } from 'vue'
import { baseConfig, scale } from './config'
import { drawRectWithInnerBorder, drawTextAnnotation, initData } from './utils'
import CanvasView from './CanvasView.vue'

const props = defineProps({
  drawDatas: {
    type: Object,
    default: () => ({}), // 确保返回一个空对象
  },
  showTitle: {
    type: Boolean,
    default: true,
  },
})
const canvasViewRef = ref()
const canvasWidth = ref()
const canvasHeight = ref()
const cutLogo = baseConfig.cutLogo
const cutLogo1 = baseConfig.cutLogo1
const showImg = ref()
const fit = ref('fit')
const drawData = JSON.parse(JSON.stringify(props.drawDatas))
drawData.canvasWidth = drawData.bin.r.w
drawData.canvasHeight = drawData.bin.r.h

initData(drawData)

canvasWidth.value =
  drawData.canvasWidth + baseConfig.widthPadding > baseConfig.minWidth
    ? drawData.canvasWidth + baseConfig.widthPadding
    : baseConfig.minWidth

canvasHeight.value = drawData.canvasHeight + baseConfig.heightPadding

const startX =
  drawData.canvasWidth + baseConfig.widthPadding > baseConfig.minWidth
    ? baseConfig.startX
    : (baseConfig.minWidth - drawData.canvasWidth) / 2
const startY = baseConfig.startY

// 图片旋转缓存，避免重复旋转
const rotateImgCache = new Map<string, { x: string, x90: string, x180: string }>()
let tipTextSize = 90 // 顶部文本大小
let paddingX = 800
let globalAlpha = 1
let xUrl = drawData.paintFormulaVOList[0].knifeLineUrl

function rotateBase64Image(base64, rotateDegrees) {
  return new Promise((resolve, reject) => {
    const img = new window.Image()
    img.crossOrigin = 'Anonymous'
    img.onload = function () {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      canvas.width =
        rotateDegrees == 90 || rotateDegrees == 270 ? img.height : img.width
      canvas.height =
        rotateDegrees == 90 || rotateDegrees == 270 ? img.width : img.height
      ctx.translate(canvas.width / 2, canvas.height / 2)
      ctx.rotate((rotateDegrees * Math.PI) / 180)
      ctx.drawImage(img, -img.width / 2, -img.height / 2, img.width, img.height)
      resolve(canvas.toDataURL())
    }
    img.onerror = reject
    img.src = base64
  })
}

// 预加载图片并缓存
async function getRotateImg(url) {
  if (!url) return { x: '', x90: '', x180: '' }
  if (rotateImgCache.has(url)) return rotateImgCache.get(url)
  // 只旋转一次并缓存
  const [x, x90, x180] = await Promise.all([
    rotateBase64Image(url, 0),
    rotateBase64Image(url, 90),
    rotateBase64Image(url, 180)
  ])
  const result = { x, x90, x180 }
  rotateImgCache.set(url, result)
  return result
}

// 图片对象缓存，避免重复 new Image
const imageObjCache = new Map<string, HTMLImageElement>()
function getImageObj(src) {
  if (!src) return null
  if (imageObjCache.has(src)) return imageObjCache.get(src)
  const img = new window.Image()
  img.crossOrigin = 'Anonymous'
  img.src = src
  imageObjCache.set(src, img)
  return img
}

// 绘制主函数
async function onDraw(ctx: CanvasRenderingContext2D) {
  // 预加载旋转图片
  let rotateImgs = { x: '', x90: '', x180: '' }
  if (xUrl) {
    rotateImgs = await getRotateImg(xUrl)
  }
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvasWidth.value, canvasHeight.value);

  if(props.showTitle) {
  // 绘制顶部文本
  drawTextAnnotation(ctx, 100, startY / 10, 0, startY / 5, {
    text: `拼版方式: ${drawData.type}`,
    fontSize: tipTextSize / scale,
    fontFamily: 'Arial',
    color: 'red',
    position: 'right',
    fontWeight: 'bold'
  })
  drawTextAnnotation(ctx, 100, (startY / 10) * 4, 0, startY / 5, {
    text: `纸张规格: ${drawData.paperStandard}`,
    fontSize: tipTextSize / scale,
    fontFamily: 'Arial',
    color: 'red',
    position: 'right',
    fontWeight: 'bold'
  })
  const newW =
    drawData.bin.r.w +
    +(drawData.bin.r.w > drawData.bin.r.h
      ? drawData.cutLongLayer
      : drawData.cutShortLayer)
  const newH =
    drawData.bin.r.h +
    +(drawData.bin.r.h > drawData.bin.r.w
      ? drawData.cutLongLayer
      : drawData.cutShortLayer)
  drawTextAnnotation(ctx, 1020 + paddingX, startY / 10, 0, startY / 5, {
    text: `纸张尺寸(cm): ${(newW / 100).toFixed(0)}x${(newH / 100).toFixed(0)}`,
    fontSize: tipTextSize / scale,
    fontFamily: 'Arial',
    color: 'red',
    position: 'right',
    fontWeight: 'bold'
  })
  drawTextAnnotation(ctx, 1020 + paddingX, (startY / 10) * 4, 0, startY / 5, {
    text: `有效印面(cm): ${drawData.effectiveLength / 100}x${drawData.effectiveWidth / 100}`,
    fontSize: tipTextSize / scale,
    fontFamily: 'Arial',
    color: 'red',
    position: 'right',
    fontWeight: 'bold'
  })

  // 画图例
  const legendArr = [
    {
      color: '#a8a8a8',
      x: 1690 + 2.2 * paddingX,
      y: startY / 10 + 22,
      text: '纸张大小（含咬口）',
      textX: 1860 + 2.2 * paddingX,
      textY: startY / 10,
      isDotted: false
    },
    {
      color: '#a8a8a8',
      x: 1690 + 2.2 * paddingX,
      y: (startY / 10) * 4 + 22,
      text: '有效印面(不含咬口)',
      textX: 1860 + 2.2 * paddingX,
      textY: (startY / 10) * 4,
      isDotted: true
    },
    {
      color: '#20894d',
      x: 2440 + 3.2 * paddingX,
      y: startY / 10 + 22,
      text: '部件放置尺寸(含出血)  ',
      textX: 2610 + 3.2 * paddingX,
      textY: startY / 10,
      isDotted: false
    },
    {
      color: '#20894d',
      x: 2440 + 3.2 * paddingX,
      y: (startY / 10) * 4 + 22,
      text: '实际尺寸（不含出血）',
      textX: 2610 + 3.2 * paddingX,
      textY: (startY / 10) * 4,
      isDotted: true
    },
    {
      color: '#77a0ff',
      x: 3240 + 4.2 * paddingX,
      y: startY / 10 + 22,
      text: '实际尺寸（含出血）',
      textX: 3410 + 4.2 * paddingX,
      textY: startY / 10,
      isDotted: false
    },
    {
      color: '#77a0ff',
      x: 3240 + 4.2 * paddingX,
      y: (startY / 10) * 4 + 22,
      text: '实际尺寸（不含出血）',
      textX: 3410 + 4.2 * paddingX,
      textY: (startY / 10) * 4,
      isDotted: true
    }
  ]
  for (const legend of legendArr) {
    drawRectWithInnerBorder(
      ctx,
      legend.x,
      legend.y,
      160,
      40,
      legend.color,
      {
        fillOpacity: legend.color === '#20894d' || legend.color === '#77a0ff' ? 0.8 : 0,
        borderWidth: 4,
        borderOpacity: 1,
        isDotted: legend.isDotted,
        dashArr: legend.isDotted ? [10, 10] : undefined
      }
    )
    drawTextAnnotation(ctx, legend.textX, legend.textY, 0, startY / 5, {
      text: legend.text,
      fontSize: tipTextSize / scale,
      fontFamily: 'Arial',
      color: legend.color,
      position: 'right',
      fontWeight: 'bold'
    })
  }


    
}
  // 灰色实线
  drawRectWithInnerBorder(
    ctx,
    startX - drawData.cutLongLayer / 2,
    startY - drawData.cutShortLayer / 2,
    drawData.canvasWidth +
      (drawData.canvasWidth > drawData.canvasHeight
        ? +drawData.cutLongLayer
        : +drawData.cutShortLayer),
    drawData.canvasHeight +
      (drawData.canvasWidth > drawData.canvasHeight
        ? +drawData.cutShortLayer
        : +drawData.cutLongLayer),
    '#a8a8a8',
    {
      fillOpacity: 0,
      borderWidth: 20,
      borderOpacity: 1
    }
  )

  // 灰色虚线
  drawRectWithInnerBorder(
    ctx,
    startX,
    startY,
    drawData.canvasWidth,
    drawData.canvasHeight,
    '#a8a8a8',
    {
      fillOpacity: 0,
      borderWidth: 10,
      borderOpacity: 1,
      isDotted: true
    }
  )
  // 预加载所有需要的图片对象
  const knifeLineImgObj = getImageObj(rotateImgs.x90)
  const knifeLineImgObjPromise = new Promise((resolve) => {
    if (!knifeLineImgObj) return resolve(null)
    if (knifeLineImgObj.complete) return resolve(knifeLineImgObj)
    knifeLineImgObj.onload = () => resolve(knifeLineImgObj)
    knifeLineImgObj.onerror = () => resolve(null)
  })

  // 预加载 cutLogo/cutLogo1
  const cutLogoImgObj = getImageObj(cutLogo)
  const cutLogo1ImgObj = getImageObj(cutLogo1)

  // 优化循环，减少异步和重复操作
  for (const item of drawData.placed) {
    ctx.globalAlpha = 1
    // 绿色虚线
    drawRectWithInnerBorder(
      ctx,
      item.x + startX,
      item.y + startY - 1,
      item.rectangleWdith,
      item.rectangleHeight,
      '#20894d',
      {
        fillOpacity: 0,
        borderWidth: 6,
        borderOpacity: 0.7,
        isDotted: true
      }
    )
    if (item.r.old.length === 0) {
      drawTextAnnotation(
        ctx,
        item.x + startX,
        item.y + startY,
        item.rectangleWdith - drawData.cutSpace * 2 * scale,
        item.rectangleHeight,
        {
          text: item.r.id,
          fontSize: tipTextSize / scale,
          fontFamily: 'Arial',
          color: '#20894d',
          position: 'center',
          rotate: item.r.hor ? 0 : -90,
          autoFit: true
        }
      )
      // 绿色色块
      drawRectWithInnerBorder(
        ctx,
        item.x + startX + drawData.cutSpace * scale,
        item.y + startY + drawData.cutSpace * scale,
        item.rectangleWdith - drawData.cutSpace * 2 * scale,
        item.rectangleHeight - drawData.cutSpace * 2 * scale,
        '#20894d',
        {
          fillOpacity: 0.4,
          borderWidth: 2,
          borderOpacity: 0.7
        }
      )
      ctx.globalAlpha = globalAlpha
      // 绘制刀线图片（旋转90度）
      if (ctx.globalAlpha === globalAlpha && rotateImgs.x90) {
        await knifeLineImgObjPromise
        if (knifeLineImgObj && knifeLineImgObj.complete) {
          ctx.drawImage(
            knifeLineImgObj,
            item.x + startX + drawData.cutSpace * scale,
            item.y + startY + drawData.cutSpace * scale,
            item.rectangleWdith - drawData.cutSpace * 2 * scale,
            item.rectangleHeight - drawData.cutSpace * 2 * scale
          )
        }
      }
    } else {
      ctx.globalAlpha = 1
      // 优化 oldItem 循环，先预加载图片
      const oldImgs: HTMLImageElement[] = []
      if (xUrl) {
        const imgx = getImageObj(xUrl)
        if (imgx) oldImgs.push(imgx)
      }
      // 绘制产品图片
      for (const [oldIndex, oldItem] of item.r.old.entries()) {
        if (oldImgs[0] && oldImgs[0].complete) {
          ctx.globalAlpha = baseConfig.colorOpacity.product
          ctx.drawImage(
            oldImgs[0],
            oldItem.x + startX + drawData.cutSpace * scale,
            oldItem.y + startY + drawData.cutSpace * scale,
            oldItem.rectangleWdith - drawData.cutSpace * 2 * scale,
            oldItem.rectangleHeight - drawData.cutSpace * 2 * scale
          )
          ctx.globalAlpha = 1
        }
      }
      // 绘制蓝色块和切割线
      for (const [oldIndex, oldItem] of item.r.old.entries()) {
        ctx.globalAlpha = baseConfig.colorOpacity.blue
        drawRectWithInnerBorder(
          ctx,
          oldItem.newx + startX + drawData.cutSpace * scale,
          oldItem.newy + startY + drawData.cutSpace * scale,
          oldItem.newrectangleWdith - drawData.cutSpace * 2 * scale,
          oldItem.newRectangleHeight - drawData.cutSpace * 2 * scale,
          oldItem.color,
          {
            fillOpacity: 0.7,
            borderWidth: 4,
            borderOpacity: 0.8
          }
        )
        if (oldIndex > 0) {
          // 切割线图片
          let img = item.r.hor ? cutLogoImgObj : cutLogo1ImgObj
          if (img && img.complete) {
            ctx.globalAlpha = baseConfig.colorOpacity.cutPhoto
            if (item.r.hor) {
              ctx.drawImage(
                img,
                oldItem.newx + startX + drawData.cutSpace * scale,
                oldItem.newy + startY + drawData.cutSpace * scale,
                (item.r.hor ? -item.r.me.space : oldItem.newrectangleWdith) -
                  drawData.cutSpace * 2 * scale,
                (item.r.hor ? oldItem.newRectangleHeight : -item.r.me.space) -
                  drawData.cutSpace * 2 * scale
              )
            } else {
              ctx.globalAlpha = baseConfig.colorOpacity.cutPhoto
              ctx.drawImage(
                img,
                oldItem.newx + startX + drawData.cutSpace * scale,
                oldItem.newy +
                  startY -
                  item.r.me.space -
                  drawData.cutSpace * scale * 1,
                oldItem.newrectangleWdith - drawData.cutSpace * scale * 2,
                item.r.me.space + drawData.cutSpace * scale * 2
              )
            }
          }
        }
        ctx.globalAlpha = 1
        drawTextAnnotation(
          ctx,
          oldItem.newx + startX + drawData.cutSpace * scale,
          oldItem.newy + startY + drawData.cutSpace * scale,
          oldItem.newrectangleWdith,
          oldItem.newRectangleHeight,
          {
            text: oldItem.id,
            fontSize: tipTextSize / scale,
            fontFamily: 'Arial',
            color: oldItem.color,
            position: 'center',
            rotate: item.r.hor ? -90 : 0,
            autoFit: true
          }
        )
      }
    }
  }

  // 导出图片，减少延迟
  nextTick(() => exportCanvasToImage())
}

function exportCanvasToImage() {
  if (!canvasViewRef.value || !canvasViewRef.value.canvasRef) return
  const canvas = canvasViewRef.value.canvasRef()
  if (!canvas) return

  function setImageUrl(url: string) {
    showImg.value = url
  }

  function handleExportError(error: unknown) {
    showImg.value = ''
    import('element-plus').then(({ ElMessage }) => {
      ElMessage.error('导出图片失败：存在跨域资源，无法预览。请检查图片资源的跨域设置。')
    })
    console.error('导出canvas为图片失败:', error)
  }

  function exportImageAsync() {
    try {
      let dataUrl = ''
      try {
        dataUrl = canvas.toDataURL('image/png', 0.1)
        if (dataUrl && dataUrl.startsWith('data:image/png')) {
          setImageUrl(dataUrl)
          return
        }
      } catch (e) {}
      dataUrl = canvas.toDataURL('image/png', 0.1)
      setImageUrl(dataUrl)
    } catch (error) {
      handleExportError(error)
    }
  }

  if ('requestIdleCallback' in window) {
    // @ts-ignore
    requestIdleCallback(exportImageAsync)
  } else {
    setTimeout(exportImageAsync, 0)
  }
}
</script>

<style scoped>
.pb-container {
  width: 100%;
  /* height: 80vh; */
  padding: 20px;
  box-sizing: border-box;
}
::v-deep .el-image-viewer__canvas img {
  background: #fff;
}
</style>
