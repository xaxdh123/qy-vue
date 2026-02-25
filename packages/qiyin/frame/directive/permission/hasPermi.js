/**
 * v-hasPermi 操作权限处理
 * Copyright (c) 2019 ruoyi
 */

import useUserStore from '@/store/modules/user'
import { usePermission } from '@qiyin/hooks'
export default {
  mounted(el, binding, vnode) {
    let { value } = binding
    const { hasPermission } = usePermission(value)
    if (value && value instanceof Array && value.length > 0) {
      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    } else {
      throw new Error('请设置操作权限标签值')
    }
  }
}
