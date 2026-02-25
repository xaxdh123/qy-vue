/**
 * 获取图形顶点坐标
 * @param {*} edges
 * @param {*} radius
 * @returns
 */

const getPolygonVertices = (edges, radius) => {
  const vertices = []
  const interiorAngle = (Math.PI * 2) / edges
  let rotationAdjustment = -Math.PI / 2
  if (edges % 2 === 0) {
    rotationAdjustment += interiorAngle / 2
  }
  for (let i = 0; i < edges; i++) {
    // 画圆取顶点坐标
    const rad = i * interiorAngle + rotationAdjustment
    vertices.push({
      x: Math.cos(rad) * radius,
      y: Math.sin(rad) * radius
    })
  }
  return vertices
}

const uuid = () => {
  // Generate a simple UUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    var r = (Math.random() * 16) | 0,
      v = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString(16)
  })
}

// 取整双数
const roundToNearestEven = (number) => {
  // 四舍五入到最接近的整数
  const rounded = Math.round(number)
  // 如果四舍五入结果是奇数，调整到最接近的偶数
  return rounded % 2 === 0 ? rounded : rounded - 1
}
export { getPolygonVertices, uuid, roundToNearestEven }
