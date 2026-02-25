import { canvasOnMitt, tabChangeMitt, tabChangeOnMitt } from '../draw2d/Emitter'
import Buttons from './Buttons'
import { ElMessage } from 'element-plus'
import { selectedMeshOnMitt, selectedMeshTo2DCanvasMitt } from './Emitter'
import World from './World'

export default class ButtonMenu {
  static instance
  constructor() {
    if (ButtonMenu.instance) return ButtonMenu.instance
    ButtonMenu.instance = this
    this.buttons = []
    this.world = new World()
    this.isActive = false
    this.container = document.createElement('div')
    this.container.style.position = 'absolute'
    this.container.style.zIndex = '9999999'
    this.container.style.display = 'none'
    this.container.style.border = '1px solid red'
    this.tabName = '3DCanvas'
    document.body.appendChild(this.container)

    selectedMeshOnMitt((val) => {
      this.selectedMesh = val
    })
    canvasOnMitt((val) => {
      this.fabricCanvasWorkspace = val.workspace
    })

    tabChangeOnMitt((val) => {
      this.tabName = val
    })

    this.bindButton()
  }

  addButton(label, onClick) {
    const button = new Buttons(label, onClick)
    button.appendTo(this.container)
    this.buttons.push(button)
    this.updateButtonPositions()
  }

  clearButtons() {
    this.container.innerHTML = ''
  }

  updateButtonPositions() {
    this.buttons.forEach((button, index) => {
      button.setPosition(0, index * 35)
    })
  }

  setPosition(x, y) {
    this.container.style.left = `${x}px`
    this.container.style.top = `${y}px`
  }

  show() {
    console.log(this.tabName)
    if (!this.tabName.includes('3D')) return
    this.container.style.display = 'block'
    this.isActive = true
  }

  hide() {
    if (!this.tabName.includes('3D')) return
    this.container.style.display = 'none'
    this.isActive = false
  }

  bindButton() {
    this.addButton('上传图片', () => this.addPic())
    this.addButton('编辑图片', () => this.goTo2d())
  }

  addPic() {
    this.hide()
    this.texture = this.world.texture

    const { length, width } = this.selectedMesh.material.map.source.data

    this.texture.uploadTexture(length, width, 'cover').then((map) => {
      console.log(this.selectedMesh)
      this.selectedMesh.material.map = map
    })
  }

  goTo2d() {
    if (!this.fabricCanvasWorkspace || !this.selectedMesh) {
      ElMessage.error('画布尺寸设计有误')
      return
    }

    selectedMeshTo2DCanvasMitt(this.selectedMesh)

    const width = this.selectedMesh.material.map.source.data.width
    const height = this.selectedMesh.material.map.source.data.height
    this.fabricCanvasWorkspace.clear()
    this.fabricCanvasWorkspace.setSize(
      this.selectedMesh.userData.length * this.selectedMesh.parent.scale.x,
      this.selectedMesh.userData.width * this.selectedMesh.parent.scale.z
    )

    this.fabricCanvasWorkspace.workSpaceUtils.setWorkSpaceBackMaterial(
      '../../../public/back.jpg'
    )

    this.hide()
    tabChangeMitt('2DCanvas')
    this.tabName = '2DCanvas'
  }
}
