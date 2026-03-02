/**
 * 处理拖放事件 拖拽元素可以放入画布
 * 1.目标位置精准
 * 2.能够在画布当中生成对应的元素
 */

import WorkSpace from './WorkSpace'

export default class DraggingObjects {
  constructor() {
    this.elementList = null
    this.workspaceUtil = new WorkSpace()
    this.fabricCanvas = this.workspaceUtil.canvas
    this.lastImageAddress = ''
    this.isDragging = false
    this.lastPosX = 0
    this.lastPosY = 0
    this.mouseForm = { x: 0, y: 0 }
    this.mouseTo = { x: 0, y: 0 }
    this.pointerVpt = { x: 0, y: 0 }
    // 初始化事件监听器
    this.initEventListeners()
  }

  /**
   * 获取当前正在拖拽的元素
   *
   * @param {event} event - event
   */
  handleDragStart(event) {
    this.lastImageAddress = this.elementList.value[event].address_g
  }

  /**
   * 监听元素是否被放到画布当中
   *
   * @param {event} event - 触发拖拽结束的事件对象
   * @return {void} 无返回值。
   */
  handleDrop(event) {
    // 画布元素距离浏览器左侧和顶部的距离
    const offset = {
      left: this.fabricCanvas.getSelectionElement().getBoundingClientRect()
        .left,
      top: this.fabricCanvas.getSelectionElement().getBoundingClientRect().top
    }

    // 鼠标坐标转换成画布的坐标(未经过缩放和平移的坐标)
    const point = {
      x: event.e.x - offset.left,
      y: event.e.y - offset.top
    }

    // 转换后的坐标，restorePointerVpt 不受视窗变换的影响
    this.pointerVpt = this.fabricCanvas.restorePointerVpt(point)

    // 创建元素
    this.createElement(this.lastImageAddress, this.pointerVpt)
  }

  /**
   * 根据提供的图像地址和指针坐标在Fabric画布上创建元素
   *
   * @param {string} address - 用作元素的图像的URL
   * @param {Object} pointerVpt - 画布上指针的坐标
   * @param {number} pointerVpt.y - 画布上指针的垂直坐标
   * @param {number} pointerVpt.x - 画布上指针的水平坐标
   * @return {void} 此函数不返回任何内容。
   */
  createElement(address, pointerVpt) {
    fabric.Image.fromURL(address, (img) => {
      img.top = pointerVpt.y - 24
      img.left = pointerVpt.x - 24
      this.fabricCanvas.add(img)
      this.fabricCanvas.renderAll()
      this.lastImageAddress = ''
    })
  }

  /**
   * 处理fabricCanvas的拖动事件
   *
   * @param {Event} event - 拖动事件对象。
   * @return {void} 该函数没有返回值。
   */
  handleDrag(event) {
    /* 按下鼠标事件 */
    this.fabricCanvas.on('mouse:down', (opt) => {
      this.mouseForm.x = opt.e.clientX
      this.mouseForm.y = opt.e.clientY
      const evt = opt.e

      /**
       * 按下alt键 拖动画布
       * 有bug 暂时不用
       */
      // if (evt.altKey) {
      //   this.isDragging = true;
      //   this.lastPosX = evt.clientX;
      //   this.lastPosY = evt.clientY;
      // }
    })

    /* 移动鼠标事件 */
    this.fabricCanvas.on('mouse:move', (opt) => {
      if (this.isDragging) {
        const evt = opt.e
        const vpt = this.fabricCanvas.viewportTransform
        vpt[4] += evt.clientX - this.lastPosX
        vpt[5] += evt.clientY - this.lastPosY
        this.lastPosX = evt.clientX
        this.lastPosY = evt.clientY
      }
    })

    /* 松开鼠标事件 */
    this.fabricCanvas.on('mouse:up', (opt) => {
      this.mouseTo.x = opt.e.clientX
      this.mouseTo.y = opt.e.clientY
      this.isDragging = false
      this.fabricCanvas.selection = true
    })

    // /** 鼠标悬浮事件 */
    // this.fabricCanvas.on('mouse:over', (opt) => {
    //   const target = opt.target
    //   if (target.customControls.mtr) {
    //   }
    // })
  }

  /**
   * 初始化事件监听器
   */
  initEventListeners() {
    this.handleDrag()
    this.fabricCanvas.on('drop', this.handleDrop.bind(this))
  }

  // 返回鼠标最后拖拽时松开鼠标的坐标
  getPointerVpt() {
    return this.pointerVpt
  }

  // 拖拽来自系统桌面
  isDraggingFromDesktop(e) {
    // 检查拖动源，返回 true 表示来自桌面
    return (
      e.dataTransfer.items &&
      e.dataTransfer.items.length > 0 &&
      e.dataTransfer.items[0].kind === 'file'
    )
  }

  /**
   * 拖入文件
   * @param files 选中的文件
   */
  handleFilesFromDesktop(e) {
    e.preventDefault()
    if (this.isDraggingFromDesktop(e)) {
      const files = e.dataTransfer.files
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            const dataUrl = e.target.result
            fabric.Image.fromURL(dataUrl, (img) => {
              img.originName = '图片'
              img.dirty = true
              this.fabricCanvas.add(img)
              this.fabricCanvas.requestRenderAll()
            })
          }
          reader.readAsDataURL(file)
        }
      }
    }
  }
}
