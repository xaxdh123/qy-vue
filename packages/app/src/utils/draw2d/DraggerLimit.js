/**
 * 绘制时将点的坐标限制在 fabric 画布的边界内。
 * @param {number} x - 点的 x 坐标。
 * @param {number} y - 点的 y 坐标。
 * @param {object} fabricCanvas - fabric 画布对象。
 */
export function limitPoint(fabricCanvas) {
  fabricCanvas.on('object:scaling', (e) => {
    if (e.target.width * e.target.scaleX > fabricCanvas.width - 0) {
      e.target.scaleX = (fabricCanvas.width - 2) / e.target.width
    }
    if (e.target.height * e.target.scaleY > fabricCanvas.height - 0) {
      e.target.scaleY = (fabricCanvas.height - 2) / e.target.height
    }
  })
}

/**
 * 监听鼠标移动事件，限制点的坐标在画布的边界内
 * 移动拖拽的时候显限制不能超过画布范围
 * @param {object} fabricCanvas - fabric 画布对象。
 */
export function handleMouseMoveing(fabricCanvas) {
  fabricCanvas.on('object:moving', (e) => {
    let padding = 0 // 内容距离画布的空白宽度，主动设置
    var obj = e.target
    if (
      obj.currentHeight > obj.canvas.height - padding * 2 ||
      obj.currentWidth > obj.canvas.width - padding * 2
    ) {
      return
    }
    obj.setCoords()
    if (
      obj.getBoundingRect().top < padding ||
      obj.getBoundingRect().left < padding
    ) {
      obj.top = Math.max(obj.top, obj.top - obj.getBoundingRect().top + padding)
      obj.left = Math.max(
        obj.left,
        obj.left - obj.getBoundingRect().left + padding
      )
    }
    if (
      obj.getBoundingRect().top + obj.getBoundingRect().height >
        obj.canvas.height - padding ||
      obj.getBoundingRect().left + obj.getBoundingRect().width >
        obj.canvas.width - padding
    ) {
      obj.top = Math.min(
        obj.top,
        obj.canvas.height -
          obj.getBoundingRect().height +
          obj.top -
          obj.getBoundingRect().top -
          padding
      )
      obj.left = Math.min(
        obj.left,
        obj.canvas.width -
          obj.getBoundingRect().width +
          obj.left -
          obj.getBoundingRect().left -
          padding
      )
    }
  })
}
