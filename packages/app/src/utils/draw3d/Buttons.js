import { tabChangeOnMitt } from '../draw2d/Emitter'

export default class Buttons {
  constructor(label, fun) {
    this.button = document.createElement('button')
    this.styleButton(label)

    // 绑定实例
    this.boundClickFun = fun.bind(this)
    this.handleMouseEnter = this.handleMouseEnter.bind(this)
    this.resetButtonStyle = this.resetButtonStyle.bind(this)
    this.handleTouchStart = this.handleTouchStart.bind(this)
    this.addMouseEvents()
  }

  styleButton(label) {
    Object.assign(this.button.style, {
      position: 'absolute',
      zIndex: '9999999',
      cursor: 'pointer',
      backgroundColor: 'rgba(255, 255, 255, 1)',
      padding: '5px',
      border: 'none',
      borderRadius: '7px',
      width: '100px',
      height: '35px',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      fontSize: '13px',
      color: 'black'
    })
    this.button.innerText = label
  }

  // 添加鼠标事件
  addMouseEvents() {
    this.button.addEventListener('click', this.boundClickFun)
    this.button.addEventListener('mouseenter', this.handleMouseEnter)
    this.button.addEventListener('mouseleave', this.resetButtonStyle)
    this.button.addEventListener('touchend', this.boundClickFun)
    this.button.addEventListener('touchstart', this.handleTouchStart)
    this.button.addEventListener('touchend', this.resetButtonStyle)
  }

  // 清空监听
  clearListeners() {
    this.button.removeEventListener('click', this.boundClickFun)
    this.button.removeEventListener('mouseenter', this.handleMouseEnter)
    this.button.removeEventListener('mouseleave', this.resetButtonStyle)
    this.button.removeEventListener('touchend', this.boundClickFun)
    this.button.removeEventListener('touchstart', this.handleTouchStart)
    this.button.removeEventListener('touchend', this.resetButtonStyle)
  }

  handleTouchStart() {
    this.updateButtonStyle('#77b86d', 'white')
  }

  handleMouseEnter() {
    this.updateButtonStyle('#77b86d', 'white')
  }

  resetButtonStyle() {
    this.updateButtonStyle('rgba(255, 255, 255, 1)', 'black')
  }

  updateButtonStyle(bgColor, textColor) {
    this.button.style.backgroundColor = bgColor
    this.button.style.color = textColor
  }

  setPosition(x, y) {
    this.button.style.left = `${x}px`
    this.button.style.top = `${y}px`
  }

  appendTo(parent) {
    parent.appendChild(this.button)
  }
}
