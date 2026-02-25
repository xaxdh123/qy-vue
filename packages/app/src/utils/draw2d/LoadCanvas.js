/**
 * 根据json文件加载画布
 */
import { startLoadingTask } from './Emitter'
import WorkSpace from './WorkSpace'
export default class LoadCanvas {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.historyUtil = this.workspace.historyUtil
  }

  async loadJSON(jsonFile, callback) {
    startLoadingTask()
    // 确保元素存在id
    const temp = typeof jsonFile === 'string' ? JSON.parse(jsonFile) : jsonFile
    const tempTransform = await this._transform(temp)
    jsonFile = JSON.stringify(tempTransform)
    this.canvas.loadFromJSON(jsonFile, async () => {
      this.canvas.renderAll()
      this.historyUtil.hookImportAfter()
      await this.workspace.hookImportAfter()
    })
  }

  loadSVG(svgFile) {
    return new Promise((resolve, reject) => {
      try {
        // 清空工作区和画布
        this.workspace.clear()

        const reader = new FileReader()

        reader.onload = (event) => {
          const svgString = event.target.result

          // 使用 fabric.js 加载 SVG 字符串
          fabric.loadSVGFromString(svgString, (objects, options) => {
            try {
              // 创建一个组来计算 SVG 的整体包围盒
              const group = new fabric.Group(objects)
              const boundingBox = group.getBoundingRect() // 获取包围盒尺寸

              let { left, top, width, height } = boundingBox
              width += width * 0.1
              height += height * 0.1
              // 设置画布大小
              this.workspace.setWorkspaceBg('rgba(255, 255, 255, 0)')
              this.workspace.setSize(width, height)
              const scale = this.workspace.scale // 获取画布缩放比例
              console.log(
                'Bounding Box:',
                left,
                top,
                width,
                height,
                'Scale:',
                scale
              )

              // 遍历并调整 SVG 内的每个对象
              objects.forEach((obj) => {
                // 跳过无效对象
                if (!obj.id) return

                // 调整对象的位置和尺寸
                obj.set({
                  left: (obj.left - left) * scale,
                  top: (obj.top - top) * scale,
                  scaleX: obj.scaleX * scale,
                  scaleY: obj.scaleY * scale
                })
                obj.setCoords()

                // 将对象添加到画布
                this.canvas.add(obj)
              })

              console.log(this.canvas)
              this.canvas.requestRenderAll()

              // 设置画布内容居中
              this.workspace.workSpaceUtils.setObjectExitWorkspaceCenter()

              // 记录历史操作
              this.historyUtil.hookImportAfter()

              // 解析 Promise，返回必要的尺寸和信息
              resolve({ boundingBox, options })
            } catch (error) {
              reject(error) // 捕获处理过程中的异常
            }
          })
        }

        // 捕获读取文件的错误
        reader.onerror = (error) => reject(error)

        // 开始读取 SVG 文件
        reader.readAsText(svgFile)
      } catch (error) {
        reject(error) // 捕获整个流程中的异常
      }
    })
  }

  async _transform(json) {
    if (json.objects) {
      const all = json.objects.map((item) => {
        return this._transform(item)
      })
      await Promise.all(all)
    }
    return json
  }
}
