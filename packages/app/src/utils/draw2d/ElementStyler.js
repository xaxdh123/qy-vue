/**
 * 给新添加进画布的元素设置样式
 * 1.辅助边的样式
 * 2.元素操作点的样式
 */

import WorkSpace from './WorkSpace'

export default class ElementStyler {
  constructor(fabric) {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.defaultCornerStyle = {
      transparentCorners: false,
      cornerStyle: 'circle',
      cornerColor: '#067BEF',
      cornerSize: 8
    }

    this.defaultCommonProperties = {
      transparentCorners: false,
      borderDashArray: [3, 3],
      borderScaleFactor: 1.5,
      borderColor: '#1485ff'
    }
    this.fabric = fabric
    this.applyDefaultCornerStyle()
    // this.setDeleteButton()

    this.renderIcon = this.renderIcon.bind(this)
    this.callback = this.callback.bind(this)

    // this.fabric.Image.fromURL(rotateIcon, this.callback);

    this.canvas.on('object:added', (e) => {
      this.setCommonProperties(e.target)
    })
  }

  /*
   * 设置默认的操作角点样式
   */
  applyDefaultCornerStyle() {
    this.fabric.Object.prototype.transparentCorners =
      this.defaultCornerStyle.transparentCorners
    this.fabric.Object.prototype.cornerStyle =
      this.defaultCornerStyle.cornerStyle
    this.fabric.Object.prototype.cornerColor =
      this.defaultCornerStyle.cornerColor
    this.fabric.Object.prototype.cornerSize = this.defaultCornerStyle.cornerSize
    this.fabric.Object.prototype.controls.mtr.withConnection = false // 旋转操作点连接线关闭
  }

  /**
   * 设置图形元素的公共属性
   * @param {fabric.Object} obj - Fabric对象
   * @param {Object} [properties] - 公共属性配置
   */
  setCommonProperties(obj) {
    const commonProperties = { ...this.defaultCommonProperties }

    obj.set({
      transparentCorners: commonProperties.transparentCorners,
      borderDashArray: commonProperties.borderDashArray,
      borderScaleFactor: commonProperties.borderScaleFactor,
      borderColor: commonProperties.borderColor
    })

    // 旋转按钮
    this.fabric.Object.prototype.controls.mtr.offsetY = -10
  }

  // 渲染图标的方法
  renderIcon(image, initialAngle) {
    return function (ctx, left, top, styleOverride, fabricObject) {
      let size = this.cornerSize
      ctx.save()
      ctx.translate(left, top)
      ctx.rotate(
        fabric.util.degreesToRadians(fabricObject.angle + initialAngle)
      )
      ctx.drawImage(image, -size / 2, -size / 2, size, size)
      ctx.restore()
    }
  }

  // 图标的下载链接省略
  callback(image, isError) {
    if (!isError) {
      this.fabric.Object.prototype.controls.mtr = new fabric.Control({
        x: 0,
        y: -0.5,
        offsetY: -35,
        actionHandler: fabric.controlsUtils.rotationWithSnapping,
        cursorStyleHandler: fabric.controlsUtils.rotationStyleHandler,
        // 渲染图标
        render: this.renderIcon(image._element, 0),
        // 设置控制点大小
        cornerSize: 20,
        originX: 'center',
        originY: 'center'
      })
    }
  }

  // 更换鼠标指针样式
  changeCursorStyle() {
    fabric.Object.prototype.controls.mtr.cursorStyle = fabric.Image.fromURL(
      '../assets/icons/rotate.png'
    )
  }

  // 设置右上角控制点删除按钮
  setDeleteButton() {
    const delDataUrl =
      'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxZW0iIGhlaWdodD0iMWVtIiB2aWV3Qm94PSIwIDAgNDggNDgiPjxnIGZpbGw9Im5vbmUiIHN0cm9rZT0iI2RjMjYyNiIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCIgc3Ryb2tlLXdpZHRoPSI0Ij48cGF0aCBkPSJNMjQgNDRjMTEuMDQ2IDAgMjAtOC45NTQgMjAtMjBTMzUuMDQ2IDQgMjQgNFM0IDEyLjk1NCA0IDI0czguOTU0IDIwIDIwIDIwWiIvPjxwYXRoIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgZD0iTTI5LjY1NyAxOC4zNDNMMTguMzQzIDI5LjY1N20wLTExLjMxNGwxMS4zMTQgMTEuMzE0Ii8+PC9nPjwvc3ZnPg=='
    var deleteImg = document.createElement('img')
    deleteImg.src = delDataUrl

    this.fabric.Object.prototype.controls.deleteControl = new fabric.Control({
      x: 0.5,
      y: -0.5,
      cursorStyle: 'pointer',
      mouseUpHandler: null,
      render: this.renderIcon(deleteImg),
      cornerSize: 20
    })
  }
}
