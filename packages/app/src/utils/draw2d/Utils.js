import { canvasOnMitt } from './Emitter'

let workspace = null

canvasOnMitt((val) => {
  workspace = val.workspace
})

/**
 * 移动端防止左右滑动的时候把网页划走
 * @param {*} e
 */
export const mobileLeftRightTouch = (e) => {
  var startX, startY

  document.addEventListener('touchstart', function (e) {
    startX = e.targetTouches[0].pageX
    startY = e.targetTouches[0].pageY
  })

  document.addEventListener(
    'touchmove',
    function (e) {
      var moveX = e.targetTouches[0].pageX
      var moveY = e.targetTouches[0].pageY

      if (Math.abs(moveX - startX) > Math.abs(moveY - startY)) {
        e.preventDefault()
      }
    },
    { passive: false }
  )
}

/**
 * 将元素缩放到适合画布的大小 返回一个scale
 * @param {*} width 对象的宽
 * @param {*} height 对象的高
 * @returns
 */
export const objFindScale = (width, height) => {
  let workSpaceSize = workspace.getWorkspaceSize()

  let scale = calculateScale(
    {
      width: width,
      height: height
    },
    workSpaceSize
  )

  return scale
}

/**
 * 计算对象自适应画布的缩放比例
 * - 如果对象宽或高小于画布的四分之一，则放大到画布的四分之一
 * - 如果对象宽或高大于画布的三分之一，则缩小到画布的三分之一
 * @param {Object} objectSize - 对象尺寸，包含宽度和高度
 * @param {Object} canvasSize - 画布尺寸，包含宽度和高度
 * @returns {number} 缩放比例
 */
export const calculateScale = (objectSize, canvasSize) => {
  const { width: objWidth, height: objHeight } = objectSize
  const { width: canvasWidth, height: canvasHeight } = canvasSize

  if (
    objWidth <= 0 ||
    objHeight <= 0 ||
    canvasWidth <= 0 ||
    canvasHeight <= 0
  ) {
    throw new Error('宽高必须为正数')
  }

  // 最小和最大尺寸约束
  const minObjWidth = canvasWidth / 4 // 四分之一宽度
  const minObjHeight = canvasHeight / 4 // 四分之一高度
  const maxObjWidth = canvasWidth / 3 // 三分之一宽度
  const maxObjHeight = canvasHeight / 3 // 三分之一高度

  // 缩放比例计算
  const minWidthScale = minObjWidth / objWidth
  const minHeightScale = minObjHeight / objHeight
  const maxWidthScale = maxObjWidth / objWidth
  const maxHeightScale = maxObjHeight / objHeight

  // 放大比例（如果过小）
  const enlargeScale = Math.max(minWidthScale, minHeightScale)

  // 缩小比例（如果过大）
  const shrinkScale = Math.min(maxWidthScale, maxHeightScale)

  // 最终缩放比例：在放大和缩小之间取值，且不超过1（原始尺寸）
  const finalScale = Math.min(Math.max(enlargeScale, shrinkScale), 1)

  return finalScale
}
