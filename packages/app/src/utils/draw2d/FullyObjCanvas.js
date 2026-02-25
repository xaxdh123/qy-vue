import { canvasOnMitt, sizeChangeOnMitt } from './Emitter'

let fabricCanvas
let workspace
let workspaceScale, canvasWidth, canvasHeight
canvasOnMitt((val) => {
  fabricCanvas = val.canvas
  workspace = val.workspace
})

sizeChangeOnMitt((val) => {
  workspaceScale = val.scale
  canvasWidth = val.width
  canvasHeight = val.height
  canvasWidth *= workspaceScale
  canvasHeight *= workspaceScale
})
/**
 * 优化布局算法，使得所有元素的面积总和小于画布的面积，
 * 同时在动态计算每行每列最适合的元素，以确保画布空间的利用达到最佳。
 * 这种问题通常涉及到动态规划或者贪心算法，
 * 并且需要考虑每种元素的尺寸以及如何合理地分配空间。
 * 我们可以使用一种“区域划分和动态调整”算法来实现这一点。这个方法的核心思想是：
 * 计算每种元素的面积。
 * 动态调整每种元素的布局，尽可能地使其在每行和每列中占用的空间最大化。
 * 调整每行和每列的布局，使得画布空间利用率最大化。
 */
const fullyObjCanvas = () => {
  // 获取画布宽高
  let canvasSize = workspace.getWorkspaceSize()
  // 获取所有非工作区元素
  const objects = fabricCanvas
    .getObjects()
    .filter(
      (obj) =>
        obj.id !== 'workspace' &&
        obj.id !== 'centerLine' &&
        obj.id !== 'centerLineText'
    )

  if (objects.length === 0) {
    console.log('没有需要铺满的元素')
    return
  }

  // 计算每种元素的面积
  const elements = objects.map((obj) => ({
    element: obj,
    width: obj.getScaledWidth(),
    height: obj.getScaledHeight(),
    area: obj.getScaledWidth() * obj.getScaledHeight()
  }))

  // 按面积从大到小排序元素
  elements.sort((a, b) => b.area - a.area)

  // 布局计算
  const layout = []

  let currentY = 0
  while (currentY < canvasSize.height) {
    let currentX = 0
    while (currentX < canvasSize.width) {
      let placed = false

      for (const el of elements) {
        const { element, width, height } = el

        // 判断是否可以放置当前元素
        if (
          currentX + width <= canvasSize.width &&
          currentY + height <= canvasSize.height
        ) {
          // 创建一个新元素副本
          const newObj = fabric.util.object.clone(element)

          // 设置元素的位置
          newObj.set({
            left: currentX,
            top: currentY
          })

          // 添加到画布
          fabricCanvas.add(newObj)

          // 更新布局记录
          layout.push({
            element: newObj,
            left: currentX,
            top: currentY
          })

          // 更新当前 X 坐标
          currentX += width
          placed = true
          break // 放置一个元素后跳出循环
        }
      }

      if (!placed) {
        // 如果没有元素可以放置，则跳到下一行
        break
      }
    }

    // 更新当前 Y 坐标
    currentY += elements[0].height // 使用最大高度的元素，以确保能容纳最宽的元素
    if (currentY >= canvasSize.height) {
      // 如果达到高度边界，停止布局
      break
    }
  }

  // 删除原始元素
  objects.forEach((obj) => {
    if (obj.id === 'workspace') return
    fabricCanvas.remove(obj)
  })

  // 更新对象边界并渲染画布
  fabricCanvas.forEachObject((obj) => {
    if (obj.id === 'workspace') return
    obj.setCoords() // 更新对象边界
  })

  fabricCanvas.renderAll() // 渲染画布
}

/**
 * 元素等比放大铺满画布
 * @param {string} type 'w' 表示宽度铺满，'h' 表示高度铺满
 */
const ratioObjCanvas = (type, obj = null) => {
  let activeObject
  if (obj) {
    activeObject = obj
  } else {
    activeObject = fabricCanvas.getActiveObject()
  }

  // 如果没有选中对象，直接返回
  if (!activeObject) {
    console.warn('没有选中对象')
    return
  }

  // 初始化边界值
  let minLeft = Infinity,
    minTop = Infinity,
    maxRight = -Infinity,
    maxBottom = -Infinity

  // 计算选中对象的外边界
  const calculateBounds = (obj) => {
    const objRight = obj.left + obj.getScaledWidth()
    const objBottom = obj.top + obj.getScaledHeight()
    minLeft = Math.min(minLeft, obj.left)
    maxRight = Math.max(maxRight, objRight)
    minTop = Math.min(minTop, obj.top)
    maxBottom = Math.max(maxBottom, objBottom)
    console.log(minLeft, maxRight, minTop, maxBottom)
  }

  // 处理单个对象或组
  if (activeObject.type === 'group') {
    activeObject.forEachObject(calculateBounds)
  } else {
    calculateBounds(activeObject)
  }

  const totalWidth = maxRight - minLeft
  const totalHeight = maxBottom - minTop

  console.log(totalWidth, totalHeight)

  // 计算缩放比例和偏移量
  let scale = 1,
    offsetX = 0,
    offsetY = 0

  if (type === 'w') {
    scale = canvasWidth / totalWidth
    // 垂直居中
    offsetY = (canvasHeight - totalHeight * scale) / 2
  } else if (type === 'h') {
    scale = canvasHeight / totalHeight
    // 水平居中
    offsetX = (canvasWidth - totalWidth * scale) / 2
  }

  console.log(scale)

  // 对选中的对象进行缩放和位置调整
  const scaledObjects = []

  const setScaledProperties = (obj) => {
    if (obj.type === 'textbox') {
      obj.set({
        fontSize: obj.fontSize * scale,
        left: (obj.left - minLeft) * scale + offsetX,
        top: (obj.top - minTop) * scale + offsetY
      })
    } else {
      obj.set({
        scaleX: obj.scaleX * scale,
        scaleY: obj.scaleY * scale,
        left: (obj.left - minLeft) * scale + offsetX,
        top: (obj.top - minTop) * scale + offsetY
      })
    }

    obj.setCoords() // 更新对象边界
    scaledObjects.push(obj) // 记录缩放后的对象
  }

  // 处理单个对象或组
  if (activeObject.type === 'group') {
    activeObject.forEachObject(setScaledProperties)
  } else {
    setScaledProperties(activeObject)
  }

  fabricCanvas.renderAll() // 渲染画布
}

export { fullyObjCanvas, ratioObjCanvas }
