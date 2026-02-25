import { setCanvasBackground } from '@/utils/draw2d/BodyBackground'
import { sceneColorMitt } from '@/utils/draw3d/Emitter'

const menuItemSettings = {
  color: 'text-stone-800',
  selectedColor: 'hover:text-[#77b86d]',
  size: 'text-2xl',
  cursor: 'cursor-pointer'
}

const cardTitle = {
  size: 'text-sm',
  weight: 'font-bold',
  marginTop: 'mt-4'
}

const cardItemSettings = {
  color: 'text-stone-800',
  // selectedColor: 'hover:text-[#77b86d] hover:rounded-[7px]',
  selectedColor: '',
  size: 'text-xl',
  cursor: 'cursor-pointer'
}

// 按钮和下拉栏样式
export const menuItemStyle = ' ' + Object.values(menuItemSettings).join(' ')

// 卡片标题样式
export const cardTitleStyle = ' ' + Object.values(cardTitle).join(' ')

// 卡片内容区域样式
export const cardItemStyle = ' ' + Object.values(cardItemSettings).join(' ')

// canvas2D 和 canvas3D 区域背景色
export const canvasBgColor = (color1, color2 = color1) => {
  setCanvasBackground(color1, color2)
  // sceneColorMitt(color)
}
