import * as THREE from 'three'
import World from './World'
import { meshColorOnMitt, selectedMeshTo2DCanvasOnMitt } from './Emitter'
import { ElMessage } from 'element-plus'

export default class Material {
  static instance
  constructor() {
    if (Material.instance) {
      return Material.instance
    }

    Material.instance = this

    this.world = new World()
    this.scene = this.world.scene

    this.oldVertex = null

    this.oldBoxHelper = null

    this.updateColor = null

    meshColorOnMitt((v) => {
      this.meshUpdateColor(v.mesh, v.color)
    })

    selectedMeshTo2DCanvasOnMitt((v) => {
      this.selectedMesh = v
    })
  }

  updateFlipY(m) {
    const selectedMesh = this.world.getSelectedMesh(m)
    selectedMesh.map.flipY = !selectedMesh.map.flipY
  }

  // 获取当前选中面
  getSelectedMesh(mesh) {
    this.meshList = this.world.meshList
    return this.meshList.find((child) => child.name === mesh)
  }

  updateModelMaterialWithCanvas(dataURL) {
    if (!this.selectedMesh) return
    this.texture = this.world.texture
    this.texture.canvasMaterial(dataURL).then((m) => {
      this.selectedMesh.material = m
      this.selectedMesh.material.castShadow = true
      this.selectedMesh.material.receiveShadow = true
      this.selectedMesh.material.needsUpdate = true
    })
  }

  updateModelMaterialWithPath(mesh, path) {
    this.texture = this.world.texture

    this.texture
      .picMaterial(path)
      .then((texture) => {
        mesh.material.map = texture
        mesh.material.needsUpdate = true
      })
      .catch((error) => {
        ElMessage.error('加载材质失败')
        console.error('Error loading material:', error)
      })
  }

  modelWithVertex(mesh) {
    // 如果已经存在 oldVertex，就从场景中移除它
    if (this.oldVertex) {
      this.scene.remove(this.oldVertex)
    }

    const g = mesh.geometry
    const pos = g.attributes.position

    // 随机亮色材质
    const posMaterial = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(Math.random(), 1.0, 0.5)
    })

    // 在循环外创建一个新的 Group
    this.oldVertex = new THREE.Group()

    for (let j = 0; j < pos.count; j++) {
      const x = pos.getX(j)
      const y = pos.getY(j)
      const z = pos.getZ(j)

      // 创建每个顶点的 Sphere
      const vertex = new THREE.Mesh(
        new THREE.SphereGeometry(0.015, 16, 16),
        posMaterial
      )

      // 设置顶点位置
      vertex.position.set(x, y, z)

      // 将这个顶点添加到 Group 中
      this.oldVertex.add(vertex)
    }

    // 将包含所有顶点的 Group 添加到场景中
    this.scene.add(this.oldVertex)
  }

  modelWithBoxHelper(mesh) {
    if (this.oldBoxHelper) this.scene.remove(this.oldBoxHelper)
    this.oldBoxHelper = new THREE.BoxHelper(mesh, 0xffff00)
    this.scene.add(this.oldBoxHelper)
  }

  meshUpdateColor(m, c) {
    m.traverse((child) => {
      if (child.isMesh) {
        child.material.color = new THREE.Color(c)
        child.material.needsUpdate = true
      }
    })
  }

  updateMaterialWithModel(path) {
    const model = this.scene.getObjectByName('model')
    if (!model) return
    model.traverse((child) => {
      if (child.isMesh && child.material.name === 'outSide') {
        this.updateModelMaterialWithPath(child, path)
      }
    })
    // this.world.meshList.forEach((child) => {
    //   if (child.isMesh) {
    //     this.updateModelMaterialWithPath(child, material)
    //   }
    //   if (child.isGroup) {
    //     child.traverse((c) => {
    //       if (c.isMesh) {
    //         this.updateModelMaterialWithPath(c, material)
    //       }
    //     })
    //   }
    // })
  }


}
