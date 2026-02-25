import type { PermissionTemplate } from '../usePermission'
import type { h, VNode } from 'vue'
import type { WatermarkProps } from 'element-plus'
import { ElementPropsType } from '.'

export type ImageOpts = {
  formatter?: (items: any[]) => string[]
  trigger?: 'hover' | 'click'
  width?: number
  height?: number
  fit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  /**
   * 如果没有图片则显示默认占位图片
   */
  placeholder?: boolean
  compressor?:
    | boolean
    | {
        w: number
        h: number
        q: number
      }
  watermark?: WatermarkProps | ((props: ElementPropsType) => WatermarkProps)
  size?: number
  onError: () => void
}

export type MenuOpts = {
  label: string
  loading?: boolean
  disabled?: boolean
  render?: (renderFunc: typeof h, context: any) => VNode
  function: (
    context: any,
    methods: {
      setLoading: (status: boolean) => void
      msg: Function
    }
  ) => any
  permission?: PermissionTemplate[]
  type?: 'default' | 'primary' | 'warning' | 'danger' | 'success'
  confirm?: {
    title: string
    onConfirm: (...args: any[]) => any
  }
}

export type ProfileOpts = {
  label: string
  value: string | number
}

export type DateOpts = {
  shortcuts: { label: string; value: () => Date }[]
}
