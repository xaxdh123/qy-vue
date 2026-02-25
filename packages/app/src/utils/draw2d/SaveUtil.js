import { uuid } from '@/utils/draw2d/Math.js'
import { saveAs } from 'file-saver'
import { jsPDF } from 'jspdf'
import { ClearImgWhite } from '@/utils/draw2d/ImageUtils.js'
import { selectBtOnMitt, startLoadingTask, stopLoadingTask } from './Emitter'
import WorkSpace from './WorkSpace'

/**
 * SaveUtil 类用于处理画布内容的保存操作，包括导出为不同格式的文件。
 */
export default class SaveUtil {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.addEmitHandler()
  }

  /**
   * 保存当前画布内容为 JSON 文件。
   */
  async saveJson() {
    try {
      // 获取 JSON 数据
      const json = this.getJson()
      await this.transformText(json.objects)

      // 处理图像
      const rawImg = await this.getDataUrl()
      // json.img = await ClearImgWhite(rawImg)

      // 获取画布尺寸
      const { width, height } = this.workspace.getWorkspaceSize
      json.width = width
      json.height = height

      // 导出 JSON 文件
      this.downFile(
        `data:text/json;charset=utf-8,${encodeURIComponent(
          JSON.stringify(json, null, '\t')
        )}`,
        'json'
      )
    } catch (error) {
      console.error('Failed to save JSON:', error)
    }
  }

  /**
   * 获取保存选项，用于导出画布内容。
   * @returns {Object} 返回保存选项对象。
   */
  _getSaveOption() {
    const workspace = this.canvas
      .getObjects()
      .find((item) => item.id === 'workspace')
    const { left, top, width, height } = workspace
    return {
      name: 'New Image',
      format: 'png',
      quality: 1,
      width,
      height,
      left,
      top
    }
  }

  getJson() {
    return this.canvas.toJSON(this.getExtensionKey())
  }

  getExtensionKey() {
    return [
      'id',
      'gradientAngle',
      'selectable',
      'hasControls',
      'linkData',
      'editable',
      'extensionType',
      'extension'
    ]
  }

  transformText(objects) {
    if (!objects) return
    objects.forEach((obj) => {
      if (obj.objects) {
        this.transformText(obj.objects)
      } else if (obj.type === 'text') {
        obj.type = 'textbox'
      }
    })
  }

  downFile(dataUrl, fileType) {
    if (this.isMobileDevice()) {
      const blob = this.dataURLtoBlob(dataUrl)
      saveAs(blob, `${uuid()}.${fileType}`)
      return
    }
    if (fileType === 'json') {
      const anchorEl = document.createElement('a')
      anchorEl.href = dataUrl
      anchorEl.download = `${uuid()}.${fileType}`
      document.body.appendChild(anchorEl) // required for firefox
      anchorEl.click()
      anchorEl.remove()
      return
    }

    let blob = null
    if (fileType === 'svg') {
      blob = new Blob([dataUrl], { type: 'image/svg+xml' })
    } else {
      blob = this.dataURLtoBlob(dataUrl)
    }

    saveAs(blob, `${uuid()}.${fileType}`)
  }

  isMobileDevice() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent
    )
  }

  /**
   * 将数据 base64 转换为 Blob 对象。
   * @param {string} dataUrl - 数据 URL。
   * @returns {Blob} 返回 Blob 对象。
   */
  dataURLtoBlob(dataUrl) {
    const arr = dataUrl.split(',')
    const mime = arr[0].match(/:(.*?);/)[1]
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)

    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }

    return new Blob([u8arr], { type: mime })
  }

  addEmitHandler() {
    selectBtOnMitt((val) => {
      const { value, type } = val
      if (type == 'download') {
        if (value === 'PNG') {
          this.savePNG()
        } else if (value === 'JSON') {
          this.saveJson()
        } else if (value === 'JPG') {
          this.saveJPG()
        } else if (value === 'SVG') {
          this.saveSVG()
        } else if (value === 'PDF') {
          this.savePdf()
        }
      }
    })
  }

  async getDataUrl() {
    try {
      const canvas = this.canvas // 确保canvas是可访问的
      this.canvas.requestRenderAll()
      canvas
        .getObjects()
        .filter((item) => item.id == 'centerLine')
        .forEach((item) => item.set('opacity', 0))

      canvas.requestRenderAll()

      // 保存当前视口变换
      const currentViewportTransform = canvas.viewportTransform.slice()

      let option = this._getSaveOption()
      canvas.setViewportTransform([1, 0, 0, 1, 0, 0])

      // 尝试获取数据URL
      const dataUrl = await new Promise((resolve, reject) => {
        try {
          let url = canvas.toDataURL(option)

          // 恢复原始视口变换
          canvas.setViewportTransform(currentViewportTransform)

          canvas
            .getObjects()
            .filter(
              (item) => item.id == 'centerLine' || item.id == 'centerLineText'
            )
            .forEach((item) => item.set('opacity', 1))

          canvas.requestRenderAll()

          resolve(url)
        } catch (error) {
          reject(error)
        }
      })

      return dataUrl
    } catch (error) {
      console.error('Failed to get data URL:', error)
      throw error // 重新抛出错误以便外部可以处理
    }
  }

  async savePdf() {
    startLoadingTask()

    // 保存1080p的PDF

    const originSize = this.workspace.getWorkspaceSize()

    const doc = new jsPDF('p', 'mm', [originSize.width, originSize.height])

    try {
      const dataUrl = await this.getDataUrl()

      if (!dataUrl) {
        stopLoadingTask()
        return
      }

      const addImageToPDF = async (imgSrc) => {
        const img = new Image()
        img.src = imgSrc
        await new Promise((resolve) => (img.onload = resolve))

        const imgWidth = img.width
        const imgHeight = img.height

        // 使用 PNG 格式并添加到 PDF
        doc.addImage(imgSrc, 'PNG', 0, 0, imgWidth, imgHeight)
      }

      // 处理第一个图像并添加到 PDF
      await addImageToPDF(dataUrl)

      // 保存 PDF
      doc.save(`${uuid()}.pdf`)
      stopLoadingTask()
    } catch (error) {
      console.log(error)
      stopLoadingTask()
    }
  }

  async saveJPG() {
    const dataUrl = await this.getDataUrl()
    this.downFile(dataUrl, 'jpg')
  }

  async savePNG() {
    const workSpace = this.workspace.getWorkspace()
    const originalBg = workSpace.fill

    this.workspace.setWorkspaceBg('rgba(255, 255, 255, 0)')

    const dataUrl = await this.getDataUrl()
    this.downFile(dataUrl, 'png')

    this.workspace.setWorkspaceBg(originalBg)
  }

  async saveSVG() {
    const workSpace = this.workspace.getWorkspace()
    const originalBg = workSpace.fill

    this.workspace.setWorkspaceBg('rgba(255, 255, 255, 0)')

    this.canvas.requestRenderAll()
    this.canvas
      .getObjects()
      .filter((item) => item.id == 'centerLine')
      .forEach((item) => item.set('opacity', 0))

    this.canvas.requestRenderAll()

    const dataUrl = await this.canvas.toSVG()
    this.downFile(dataUrl, 'svg')

    this.workspace.setWorkspaceBg(originalBg)

    this.canvas
      .getObjects()
      .filter((item) => item.id == 'centerLine' || item.id == 'centerLineText')
      .forEach((item) => item.set('opacity', 1))

    this.canvas.requestRenderAll()
  }
}
