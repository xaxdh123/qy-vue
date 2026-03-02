import { throttle } from 'lodash-es'

/**
 * 绘制生成画布背景图3 网格三
 * @param canvasWidth  // 画布宽度
 * @param canvasHeight // 画布高度
 * @param size         // 棋盘格大小
 * @param colors       // 棋盘格颜色
 * @param bgColor      // 背景填充色
 */
export function createCheckerboardPatternType(
  canvasWidth,
  canvasHeight,
  size,
  colors,
  bgColor
) {
  const patternCanvas = document.createElement('canvas')
  patternCanvas.width = canvasWidth
  patternCanvas.height = canvasHeight
  const ctx = patternCanvas.getContext('2d')
  const gridSize = size
  const startColor = colors[0]
  const endColor = colors[1]

  // 线性渐变，从上到下
  const gradient = ctx.createLinearGradient(0, 0, 0, canvasHeight)
  gradient.addColorStop(0, startColor) // 开始颜色
  gradient.addColorStop(1, endColor) // 结束颜色

  // 应用渐变
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, canvasWidth, canvasHeight)

  // 绘制垂直线
  ctx.strokeStyle = bgColor // 设置线条颜色
  ctx.lineWidth = 0.3 // 设置线条宽度
  for (let x = gridSize - 7; x <= canvasWidth; x += gridSize) {
    ctx.beginPath()
    ctx.moveTo(x, 0)
    ctx.lineTo(x, canvasHeight)
    ctx.stroke()
  }

  // 绘制水平线
  for (let y = gridSize - 7; y <= canvasHeight; y += gridSize) {
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(canvasWidth, y)
    ctx.stroke()
  }

  return patternCanvas
}

export function setCanvasBackground(color1, color2) {
  document.body.style.background = `linear-gradient(to top, ${color1}, ${color2})`
}
