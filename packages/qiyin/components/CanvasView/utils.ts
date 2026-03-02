import { scale } from './config'
interface RectStyle {
  fillOpacity?: number // 填充透明度，默认 0.3
  borderWidth?: number // 边框宽度，默认 1px
  borderOpacity?: number // 边框透明度，默认 1
  isDotted?: boolean // 是否虚线，默认 false
  dashArr?: number[] // 虚线样式，默认 [50, 50]
}
/**
 * 绘制矩形 带内边框
 * @param ctx Canvas上下文
 * @param x 目标区域左上角X坐标
 * @param y 目标区域左上角Y坐标
 * @param w 目标区域宽度
 * @param h 目标区域高度
 * @param color 颜色
 */
function drawRectWithInnerBorder(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  style: RectStyle = {}
) {
  const {
    fillOpacity = 0.3,
    borderWidth = 2,
    borderOpacity = 1,
    isDotted = false,
    dashArr = [50, 50]
  } = style
  ctx.save()
  // 绘制半透明填充
  ctx.fillStyle = `${color}${Math.round(fillOpacity * 255)
    .toString(16)
    .padStart(2, '0')}`
  ctx.fillRect(x / scale, y / scale, w / scale, h / scale)

  // 绘制内边框
  ctx.strokeStyle = `${color}${Math.round(borderOpacity * 255)
    .toString(16)
    .padStart(2, '0')}`
  ctx.lineWidth = borderWidth
  // 设置虚线样式
  if (isDotted) {
    ctx.setLineDash(dashArr)
  }
  const offset = ctx.lineWidth / 2
  ctx.strokeRect(x / scale + offset, y / scale + offset, w / scale, h / scale)
  ctx.restore()
}
interface TextAnnotationOptions {
  text?: string // 显示的文本
  fontSize?: number // 字体大小
  fontFamily?: string // 字体
  color?: string // 文字颜色
  position?: 'top' | 'right' | 'bottom' | 'left' | 'center' // 标注位置
  offset?: number // 文本偏移距离
  rotate?: number // 旋转角度
  background?: string // 背景色
  padding?: number // 内边距
  borderRadius?: number // 圆角
  showBorder?: boolean // 是否显示边框
  borderColor?: string // 边框颜色
  fontWeight?: string // 字体粗细
  autoFit?: boolean // 是否自动适应容器大小
}

/**
 * 计算文本在指定容器中的最佳字体大小
 * @param ctx Canvas上下文
 * @param text 文本内容
 * @param containerWidth 容器宽度
 * @param containerHeight 容器高度
 * @param fontFamily 字体
 * @param padding 内边距
 * @returns 最佳字体大小
 */
function calculateOptimalFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  containerWidth: number,
  containerHeight: number,
  fontFamily: string = 'Arial',
  padding: number = 4
): number {
  // 容器实际可用空间
  const availableWidth = containerWidth / scale - padding * 2
  const availableHeight = containerHeight / scale - padding * 2

  // 二分查找最佳字体大小
  let minSize = 1
  let maxSize = Math.min(availableWidth, availableHeight)
  let optimalSize = minSize

  while (minSize <= maxSize) {
    const midSize = Math.floor((minSize + maxSize) / 2)
    ctx.font = `${midSize}px ${fontFamily}`
    const metrics = ctx.measureText(text)

    // 获取文本实际高度（近似值）
    const textHeight = midSize
    const textWidth = metrics.width

    if (textWidth <= availableWidth && textHeight <= availableHeight) {
      optimalSize = midSize
      minSize = midSize + 1
    } else {
      maxSize = midSize - 1
    }
  }

  return optimalSize
}

/**
 * 绘制文本标注
 * @param ctx Canvas上下文
 * @param x 目标区域左上角X坐标
 * @param y 目标区域左上角Y坐标
 * @param w 目标区域宽度
 * @param h 目标区域高度
 * @param options 标注选项
 */
function drawTextAnnotation(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  options: TextAnnotationOptions = {}
) {
  const {
    text = '',
    fontFamily = 'Arial',
    color = '#333',
    position = 'center',
    offset = 5,
    rotate = 0,
    background = 'transparent',
    padding = 4,
    borderRadius = 0,
    showBorder = false,
    borderColor = '#666',
    fontWeight = 'normal',
    autoFit = false,
    fontSize = 12
  } = options

  // 计算最佳字体大小
  const finalFontSize = autoFit
    ? calculateOptimalFontSize(ctx, text, w, h, fontFamily, padding)
    : fontSize

  ctx.save()
  // 设置字体
  ctx.font = `${fontWeight} ${finalFontSize}px ${fontFamily}`
  ctx.fillStyle = color
  ctx.textAlign = position
  ctx.textBaseline = 'middle'

  // 计算文本尺寸
  const metrics = ctx.measureText(text)
  const textWidth = metrics.width
  const textHeight = finalFontSize

  // 计算文本位置
  let textX = x / scale
  let textY = y / scale

  switch (position) {
    case 'top':
      textX = x / scale + w / 2 / scale
      textY = y / scale - offset
      break
    case 'right':
      textX = x / scale + w / scale + offset
      textY = y / scale + h / 2 / scale
      ctx.textAlign = 'left'
      break
    case 'bottom':
      textX = x / scale + w / 2 / scale
      textY = y / scale + h / scale + offset
      break
    case 'left':
      textX = x / scale - offset
      textY = y / scale + h / 2 / scale
      ctx.textAlign = 'right'
      break
    case 'center':
    default:
      textX = x / scale + w / 2 / scale
      textY = y / scale + h / 2 / scale
      break
  }

  // 绘制背景和边框
  if (background !== 'transparent' || showBorder) {
    const boxX = textX - textWidth / 2 - padding
    const boxY = textY - textHeight / 2 - padding
    const boxW = textWidth + padding * 2
    const boxH = textHeight + padding * 2

    ctx.beginPath()

    if (borderRadius > 0) {
      ctx.roundRect(boxX, boxY, boxW, boxH, borderRadius)
    } else {
      ctx.rect(boxX, boxY, boxW, boxH)
    }

    if (background !== 'transparent') {
      ctx.fillStyle = background
      ctx.fill()
    }

    if (showBorder) {
      ctx.strokeStyle = borderColor
      ctx.stroke()
    }
  }

  // 应用旋转
  if (rotate !== 0) {
    ctx.translate(textX, textY)
    ctx.rotate((rotate * Math.PI) / 180)
    ctx.translate(-textX, -textY)
  }

  // 绘制文本
  ctx.fillStyle = color
  ctx.fillText(text, textX, textY)

  ctx.restore()
}

/**
 * 初始化 数据
 * 计算出 基础的 xy  还有 简单的w h  
 */
const initData = (drawData) => {
  return drawData.placed.map((itemPlaced) => {
    itemPlaced.rectangleWdith = itemPlaced.r.w
    itemPlaced.rectangleHeight = itemPlaced.r.h
    if (itemPlaced.r.old.length > 0) {
      //  蓝色 map
      itemPlaced.r.old.map((itemOld, oldIndex) => {
        //  是否 是 横向 拼接
        if (itemPlaced.r.hor) {
          itemOld.rectangleWdith =
            itemPlaced.rectangleHeight == itemOld.h ? itemOld.w : itemOld.h
          itemOld.rectangleHeight =
            itemPlaced.rectangleHeight == itemOld.h ? itemOld.h : itemOld.w
        } else {
          itemOld.rectangleWdith =
            itemPlaced.rectangleWdith == itemOld.w ? itemOld.w : itemOld.h
          itemOld.rectangleHeight =
            itemPlaced.rectangleWdith == itemOld.w ? itemOld.h : itemOld.w
        }

        if (oldIndex === 0) {
          itemOld.x = itemPlaced.x
          itemOld.y = itemPlaced.y
        } else {
          //  是否 是 横向 拼接
          if (itemPlaced.r.hor) {
            itemOld.x =
              itemPlaced.r.old[oldIndex - 1].x +
              itemPlaced.r.old[oldIndex - 1].rectangleWdith -
              itemPlaced.r.me.space
              itemOld.y = itemPlaced.y
          } else {
            itemOld.y =
              itemPlaced.r.old[oldIndex - 1].y +
              itemPlaced.r.old[oldIndex - 1].rectangleHeight -
              itemPlaced.r.me.space
            itemOld.x = itemPlaced.x
          }
        }
        itemOld.color = '#77a0ff'
        //  此处 已算出 拼接 的 位置 和 尺寸
        // 进行 扣除 拼接 的 尺寸
        if (itemPlaced.r.old.length == 1) {
          itemOld.newrectangleWdith = itemOld.rectangleWdith
          itemOld.newRectangleHeight = itemOld.rectangleHeight
          itemOld.newx = itemOld.x
          itemOld.newy = itemOld.y
        } else if (itemPlaced.r.old.length > 1) {
          let space = itemPlaced.r.me.space
          if (
            oldIndex < itemPlaced.r.old.length - 1 &&
            oldIndex > 0 &&
            !itemPlaced.r.me.half
          ) {
            space = 2 * space
          }
          //  横向
          if (itemPlaced.r.hor) {
            itemOld.newrectangleWdith = itemOld.rectangleWdith - space
            itemOld.newRectangleHeight = itemOld.rectangleHeight
            if (oldIndex == 0) {
              itemOld.newx = itemOld.x
              itemOld.newy = itemOld.y
            } else {
              itemOld.newx =
                itemPlaced.r.old[oldIndex - 1].newx +
                itemPlaced.r.old[oldIndex - 1].newrectangleWdith +
                itemPlaced.r.me.space
              itemOld.newy = itemPlaced.r.old[oldIndex - 1].newy
            }
          } else {
            itemOld.newrectangleWdith = itemOld.rectangleWdith
            itemOld.newRectangleHeight = itemOld.rectangleHeight - space
            if (oldIndex == 0) {
              itemOld.newx = itemOld.x
              itemOld.newy = itemOld.y
            } else {
              itemOld.newx = itemOld.x
              itemOld.newy =
                itemPlaced.r.old[oldIndex - 1].newy +
                itemPlaced.r.old[oldIndex - 1].newRectangleHeight +
                itemPlaced.r.me.space
            }
          }
        }
      })
    }
    console.log('itemPlaced', drawData.placed)
  })
}

export { drawRectWithInnerBorder, drawTextAnnotation, initData }
