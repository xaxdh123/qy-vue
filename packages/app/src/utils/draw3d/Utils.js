import * as THREE from 'three'
import World from './World'

export default class Utils {
  constructor() {
    this.world = new World()
    this.scene = this.world.scene
  }

  log(message) {
    console.log(message)
  }

  /**
   * 获取geometry的坐标
   * @param {Object} g geometry
   */
  getPos(g) {
    const posArr = []
    if (g.isMesh) {
      const posAtr = g.geometry.attributes.position

      for (let i = 0; i < posAtr.count; i++) {
        const x = posAtr.getX(i)
        const y = posAtr.getY(i)
        const z = posAtr.getZ(i)

        posArr.push(new THREE.Vector3(x, y, z))
      }
    }
    return posArr
  }

  setBoxSize(obj) {
    const box = new THREE.Box3()
    box.setFromObject(obj)

    const min = box.min
    const max = box.max

    const length = Math.floor((max.x - min.x) * 100)
    const width = Math.floor((max.y - min.y) * 100)
    const height = Math.floor((max.z - min.z) * 100)

    const groupExtractList = this.groupExtract()
    const isMatch = groupExtractList.some((i) => i.name === obj.name)

    if (isMatch) {
      // console.log('实际', length, width, height)
      obj.userData.length = length
      obj.userData.width = height
      obj.userData.height = width
    } else {
      // console.log('实际', length, width, height)
      obj.userData.length = length > 10 ? length : height
      obj.userData.width = width > 10 ? width : height
      obj.userData.height = 0
    }
  }

  groupExtract() {
    return [
      {
        name: 'model',
        text: '整体'
      },
      {
        name: 'top',
        text: '顶部'
      },
      {
        name: 'bottom',
        text: '底部'
      },
      {
        name: 'body',
        text: '整体'
      },
      {
        name: 'top-top',
        text: '顶面'
      },
      {
        name: 'top-bottom',
        text: '底面'
      },
      {
        name: 'bottom-top',
        text: '顶面'
      },
      {
        name: 'bottom-bottom',
        text: '底面'
      }
    ]
  }

  processImageWithCanvas(img, targetWidth, targetHeight, mode) {
    // 创建 canvas 来处理图片
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    const MEDIUM_QUALITY_WIDTH = 1200
    const MEDIUM_QUALITY_HEIGHT = 800
    let scale = 1
    // 如果当前尺寸低于中等质量标准
    if (
      targetWidth < MEDIUM_QUALITY_WIDTH ||
      targetHeight < MEDIUM_QUALITY_HEIGHT
    ) {
      const widthRatio = MEDIUM_QUALITY_WIDTH / targetWidth
      const heightRatio = MEDIUM_QUALITY_HEIGHT / targetHeight

      // 找出需要缩放的最小比例，确保宽高比不变
      scale = Math.max(widthRatio, heightRatio)

      canvas.width = Math.floor(targetWidth * scale)
      canvas.height = Math.floor(targetHeight * scale)
    }

    let drawWidth, drawHeight, offsetX, offsetY
    const imgRatio = img.width / img.height
    const targetRatio = targetWidth / targetHeight

    switch (mode) {
      case 'cover':
        if (imgRatio > targetRatio) {
          drawWidth = targetHeight * imgRatio * scale
          drawHeight = targetHeight * scale
          offsetX = -(drawWidth - canvas.width) / 2
          offsetY = 0
        } else {
          drawWidth = targetWidth * scale
          drawHeight = (targetWidth / imgRatio) * scale
          offsetX = 0
          offsetY = -(drawHeight - canvas.height) / 2
        }
        break

      case 'contain':
        if (imgRatio > targetRatio) {
          drawWidth = targetWidth * scale
          drawHeight = (targetWidth / imgRatio) * scale
          offsetX = (canvas.width - drawWidth) / 2
          offsetY = (canvas.height - drawHeight) / 2
        } else {
          drawWidth = targetHeight * imgRatio * scale
          drawHeight = targetHeight * scale
          offsetX = (canvas.width - drawWidth) / 2
          offsetY = (canvas.height - drawHeight) / 2
        }
        break

      case 'fill':
        drawWidth = targetWidth * scale
        drawHeight = targetHeight * scale
        offsetX = 0
        offsetY = 0
        break

      case 'none':
        drawWidth = img.width * scale
        drawHeight = img.height * scale
        offsetX = (canvas.width - drawWidth) / 2
        offsetY = (canvas.height - drawHeight) / 2
        break

      case 'scale-down':
        if (img.width <= targetWidth && img.height <= targetHeight) {
          // 图片小于目标尺寸，按原大小显示
          drawWidth = img.width * scale
          drawHeight = img.height * scale
          offsetX = (canvas.width - drawWidth) / 2
          offsetY = (canvas.height - drawHeight) / 2
        } else {
          // 图片大于目标尺寸，按 contain 方式缩小
          if (imgRatio > targetRatio) {
            drawWidth = targetWidth * scale
            drawHeight = (targetWidth / imgRatio) * scale
            offsetX = (canvas.width - drawWidth) / 2
            offsetY = (canvas.height - drawHeight) / 2
          } else {
            drawWidth = targetHeight * imgRatio * scale
            drawHeight = targetHeight * scale
            offsetX = (canvas.width - drawWidth) / 2
            offsetY = (canvas.height - drawHeight) / 2
          }
        }
        break

      default:
        throw new Error(`Invalid mode: ${mode}`)
    }

    // 在 canvas 上绘制调整后的图片
    ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight)

    const dataURL = canvas.toDataURL()
    return dataURL
  }

  calculateGroupCentroid(group) {
    const groupCentroid = new THREE.Vector3()
    let totalVolume = 0

    group.traverse((mesh) => {
      if (mesh.isMesh) {
        // 计算当前mesh的包围盒中心
        mesh.geometry.computeBoundingBox()
        const boundingBox = mesh.geometry.boundingBox
        const meshCentroid = new THREE.Vector3()
          .addVectors(boundingBox.min, boundingBox.max)
          .multiplyScalar(0.5)
        mesh.localToWorld(meshCentroid) // 将质心转换到世界坐标系

        // 估算mesh体积或面积（假设以包围盒体积为近似）
        const size = new THREE.Vector3()
        boundingBox.getSize(size)
        const meshVolume = size.x * size.y * size.z

        // 加权累加质心
        groupCentroid.add(meshCentroid.clone().multiplyScalar(meshVolume))
        totalVolume += meshVolume
      }
    })

    // 计算加权平均
    if (totalVolume > 0) {
      groupCentroid.divideScalar(totalVolume)
    }
    group.userData.pos = groupCentroid
  }

  calculateGroupCenter() {
    const group = this.scene.getObjectByName('model')
    const box = new THREE.Box3().setFromObject(group)
    const center = box.getCenter(new THREE.Vector3())
    console.log(center)
    return center
  }

  // 获取样式表
  getOriginalCSSValue(element, property) {
    const stylesheets = document.styleSheets

    // 遍历所有样式表
    for (let i = 0; i < stylesheets.length; i++) {
      const rules = stylesheets[i].cssRules || stylesheets[i].rules

      // 遍历所有规则
      for (let j = 0; j < rules.length; j++) {
        const rule = rules[j]

        // 检查规则是否匹配目标元素
        if (element.matches(rule.selectorText)) {
          const value = rule.style.getPropertyValue(property)
          if (value) return value // 如果找到样式值，返回
        }
      }
    }

    return null // 未找到样式
  }
}
