import { ElMessage } from 'element-plus'
import FontFaceObserver from 'fontfaceobserver'
import { iconClickOnMitt, selectBtOnMitt } from './Emitter'
import WorkSpace from './WorkSpace'

/**
 * 文本编辑工具类
 * 1.样式
 * 2.大小
 * 3.颜色
 * 4.字间距
 * 5.排列方式
 */
export default class TextEditor {
  constructor() {
    this.workspace = new WorkSpace()
    this.canvas = this.workspace.canvas
    this.addEmitHandler()
  }

  updateStyles(activeTxt, styleProps) {
    if (!activeTxt) return

    const applyStylesToAll = (styles) => {
      Object.keys(styleProps).forEach((prop) => {
        styles[prop] = styleProps[prop]
      })
    }

    if (activeTxt.isEditing) {
      activeTxt.setSelectionStyles(styleProps)
    } else {
      activeTxt.set(styleProps)
      for (let i in activeTxt.styles) {
        for (let j in activeTxt.styles[i]) {
          applyStylesToAll(activeTxt.styles[i][j])
        }
      }
      activeTxt.dirty = true
    }

    this.canvas.renderAll()
  }

  async handleFontFamilyChange(fontFamily) {
    console.log(fontFamily)
    try {
      const activeFontFamily = new FontFaceObserver(fontFamily)
      await activeFontFamily.load(null, 15000)
      const activeTxt = this.canvas.getActiveObject()
      if (activeTxt) {
        this.updateStyles(activeTxt, { fontFamily })
      }
    } catch (error) {
      console.error(error)
      ElMessage.error('字体加载失败')
    }
  }
  // 加粗
  handleFontWeightChange() {
    this.toggleStyle('fontWeight', 'normal', 'bold')
  }

  // 斜体
  handleFontStyleChange() {
    this.toggleStyle('fontStyle', 'normal', 'italic')
  }

  // 下划线
  handleFontColorChange(e) {
    this.updateStyle('fill', e)
  }

  // 字号
  handleFontSizeChange(fontSize) {
    this.updateStyle('fontSize', fontSize)
  }

  // 字体颜色
  handleFontOpacityChange(fontOpacity) {
    this.updateStyle('opacity', fontOpacity / 100)
  }

  // 字间距
  handleFontCharSpacingChange(fontCharSpacing) {
    this.updateStyle('charSpacing', fontCharSpacing)
  }

  // 行间距
  handleFontUnderLineChange() {
    this.toggleStyle('underline')
  }

  // 删除线
  handleFontLineThroughChange() {
    this.toggleStyle('linethrough')
  }

  // 行高
  handleFontLineHeightChange(lineHeight) {
    this.updateStyle('lineHeight', lineHeight)
  }

  // 竖排
  handleSplitByGrapheme() {
    const activeTxt = this.canvas.getActiveObject()
    if (activeTxt) {
      activeTxt.splitByGrapheme = !activeTxt.splitByGrapheme
      activeTxt.width = 12 // Not sure about this line, verify if it's needed
      this.updateStyles(activeTxt, {
        splitByGrapheme: activeTxt.splitByGrapheme
      })
    }
  }
  updateStyle(property, value) {
    const activeTxt = this.canvas.getActiveObject()
    if (activeTxt) {
      this.updateStyles(activeTxt, { [property]: value })
    }
  }

  toggleStyle(property, value1 = true, value2 = false) {
    const activeTxt = this.canvas.getActiveObject()
    if (activeTxt) {
      const currentValue = activeTxt[property]
      this.updateStyles(activeTxt, {
        [property]: currentValue === value1 ? value2 : value1
      })
    }
  }

  addEmitHandler() {
    iconClickOnMitt((power) => {
      switch (power) {
        case 'bold':
          this.handleFontWeightChange()
          break
        case 'splitByGrapheme':
          this.handleSplitByGrapheme()
          break
        case 'italic':
          this.handleFontStyleChange()
          break
        case 'underline':
          this.handleFontUnderLineChange()
          break
        case 'linethrough':
          this.handleFontLineThroughChange()
          break
        default:
          break
      }
    })

    selectBtOnMitt((val) => {
      const { value, type } = val
      if (type == 'fontFamily') {
        this.handleFontFamilyChange(value)
      }
    })
  }
}
