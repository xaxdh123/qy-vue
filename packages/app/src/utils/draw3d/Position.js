import World from './World'
import Utils from './Utils'
import * as THREE from 'three'
import { modelLoadOnMitt } from './Emitter'

export default class Position {
  static instance
  constructor() {
    if (Position.instance) {
      return Position.instance
    }

    Position.instance = this

    this.utils = new Utils()
    this.world = new World()
    this.helper = this.world.helper
    this.objects = this.world.objects
  }

  /**
   * 更新模型的缩放
   *  - x:长
   *  - z:宽
   *  - y:高
   * @param {THREE.Object3D} obj - 要更新的对象 是一个group
   * @param {string} axis - 要更新的轴（'x', 'y', 'z'）
   * @param {number} scale - 缩放比例（例如长度为 100 时的比例）
   */
  updateScale(obj, axis, scale) {
    // this.originToBottom(obj)

    const width = obj.userData.height
    const height = obj.userData.width
    const length = obj.userData.length

    let afterScale = 1
    if (axis == 'x') {
      afterScale = scale / length
    } else if (axis == 'y') {
      afterScale = scale / width
    } else if (axis == 'z') {
      afterScale = scale / height
    }

    this.scaleGroup(obj, axis, afterScale)
  }

  /**
   * 更新长度
   * @param {THREE.Object3D} obj - 要更新的对象
   * @param {number} targetWidth - 目标长度
   */
  updateWidth(obj, targetWidth) {
    this.updateScale(obj, 'x', targetWidth)
  }

  /**
   * 更新高度
   * @param {THREE.Object3D} obj - 要更新的对象
   * @param {number} targetHeight - 目标高度
   */
  updateHeight(obj, targetHeight) {
    this.updateScale(obj, 'y', targetHeight)
  }

  /**
   * 更新宽度
   * @param {THREE.Object3D} obj - 要更新的对象
   * @param {number} targetWeight 目标宽度
   */
  updateWeight(obj, targetWeight) {
    this.updateScale(obj, 'z', targetWeight)
  }

  // 长 宽 高
  updateSize(obj, width, height, weight) {
    this.updateScale(obj, 'x', width)
    this.updateScale(obj, 'z', height)
    this.updateScale(obj, 'y', weight)
  }

  originToBottom(geometry) {
    console.log(geometry.boundingBox)
    //1. Find the lowest `y` coordinate
    var shift = geometry.boundingBox
      ? geometry.boundingBox.min.y
      : geometry.computeBoundingBox().min.y

    //2. Then you translate all your vertices up
    //so the vertical origin is the bottom of the feet :
    for (var i = 0; i < geometry.vertices.length; i++) {
      geometry.vertices[i].y -= shift
    }
    //or as threejs implements (WestLangley's answer) :
    geometry.translate(0, -shift, 0)

    //finally
    geometry.verticesNeedUpdate = true
  }

  scaleGroup(group, axis, scaleFactor) {
    // // 计算group中所有mesh的包围盒
    // let box = new THREE.Box3().setFromObject(group)

    // // 计算group的中心点
    // let center = box.getCenter(new THREE.Vector3())

    // // 将group移动到中心点，进行缩放，再恢复原位置
    // group.position.sub(center) // 将group移动到中心

    if (axis == 'x') {
      group.scale[axis] = scaleFactor
    } else if (axis == 'y') {
      group.scale[axis] = scaleFactor
    } else if (axis == 'z') {
      group.scale[axis] = scaleFactor
    }

    // group.position.add(center)
    console.log(group)
  }

  adjustPositions(upperGroup, lowerGroup, scaleFactor) {
    // 记录上下结构之间的相对位置
    let upperBox = new THREE.Box3().setFromObject(upperGroup)
    let lowerBox = new THREE.Box3().setFromObject(lowerGroup)

    let upperHeight = upperBox.max.y - upperBox.min.y
    let lowerHeight = lowerBox.max.y - lowerBox.min.y

    // 缩放上结构
    this.scaleGroup(upperGroup, 'y', scaleFactor)

    // 计算新的上结构高度，并调整下结构位置
    let newUpperHeight = upperBox.max.y - upperBox.min.y
    let heightDifference = newUpperHeight - upperHeight

    // 调整下结构的位置，使得盖子不会脱离盒子
    lowerGroup.position.y -= heightDifference
  }
}
