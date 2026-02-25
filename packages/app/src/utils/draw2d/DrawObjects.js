import WorkSpace from './WorkSpace'

export default class DrawObjects {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.shape = null
    // 共享的默认属性对象
    this.options = {
      angle: 0, // 初始角度为0度
      opacity: 1, // 不透明度为1（完全不透明）
      strokeWidth: 1, // 描边宽度为1像素
      strokeDashArray: null, // 描边虚线数组为null（无虚线）
      strokeLineCap: 'butt', // 描边线帽样式为butt（平直边）
      strokeDashOffset: 0, // 描边虚线偏移量为0
      strokeLineJoin: 'miter', // 描边连接样式为miter（斜角连接）
      strokeMiterLimit: 4, // 斜接面限制系数为4
      strokeUniform: true, // 描边均匀性为true
      shadow: {
        color: '#FFFFFF',
        blur: 0,
        offsetX: 0,
        offsetY: 0
      }, // 阴影为null（无阴影）
      flipX: false, // X轴翻转为false
      flipY: false, // Y轴翻转为false
      skewX: 0, // X轴倾斜角度为0度
      skewY: 0, // Y轴倾斜角度为0度
      selectable: true, // 可选中为true
      visible: true, // 可见性为true
      hasControls: true, // 显示控件为true
      hasBorders: true, // 显示边框为true
      hasRotatingPoint: true, // 显示旋转点为true
      transparentCorners: true, // 透明角落为true
      cornerSize: 6, // 角落大小为6像素
      rotatingPointOffset: 20, // 旋转点偏移为40
      padding: 0, // 内边距为0
      hoverCursor: 'pointer',
      moveCursor: 'pointer',
      clipTo: null,
      rotateNumber: 0,
      opacityNumber: 100,
      left: 0,
      top: 0
    }
  }

  draw(type) {
    if (!this.canvas) return

    // 画布的宽高
    let canvasHeight = this.canvas.clipPath.height
    let canvasWidth = this.canvas.clipPath.width

    switch (type) {
      case 'text':
        this.shape = new fabric.Textbox('在这里编辑文字', {
          ...this.options,
          fontFamily: 'Arial',
          fontSize: 16,
          fill: 'rgba(0, 0, 0, 1)',
          strokeWidth: 0,
          stroke: 'rgba(0, 0, 0, 1)',
          IText: true,
          scaleX: (canvasWidth / 60) * 0.2,
          scaleY: (canvasHeight / 60) * 0.15
        })
        break
      case 'circle':
        this.shape = new fabric.Circle({
          ...this.options,
          radius: 7.5,
          fill: 'rgba(255, 255, 255, 1)',
          stroke: 'rgba(0, 0, 0, 1)',
          strokeWidth: (canvasWidth / 15) * 0.1,
          scaleX: (canvasWidth / 15) * 0.2,
          scaleY: (canvasWidth / 15) * 0.2
        })
        break
      case 'rectangle':
        this.shape = new fabric.Rect({
          ...this.options,
          fill: 'rgba(255, 255, 255, 1)',
          width: 15,
          height: 15,
          strokeWidth: (canvasWidth / 15) * 0.1,
          stroke: 'rgba(0, 0, 0, 1)',
          rx: 0,
          ry: 0,
          scaleX: (canvasWidth / 15) * 0.2,
          scaleY: (canvasHeight / 15) * 0.15
        })
        break
      case 'ellipse':
        this.shape = new fabric.Ellipse({
          ...this.options,
          fill: 'rgba(255, 255, 255, 1)',
          stroke: 'rgba(0, 0, 0, 1)',
          strokeWidth: 1,
          rx: 5,
          ry: 3
        })
        break
      case 'triangle':
        this.shape = new fabric.Triangle({
          ...this.options,
          fill: 'rgba(255, 255, 255, 1)',
          stroke: 'rgba(0, 0, 0, 1)',
          strokeWidth: (canvasWidth / 15) * 0.1,
          width: 15,
          height: 15,
          scaleX: (canvasWidth / 15) * 0.2,
          scaleY: (canvasHeight / 15) * 0.15
        })
        break
      default:
        break
    }

    if (this.shape) {
      this.shape.set('dirty', true)
      this.shape.setCoords()
      this.canvas.add(this.shape)
    }
  }
}
