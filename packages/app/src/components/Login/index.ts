import { createVNode, render } from 'vue'
import LoginDialogComponent from './index.vue'

let vm: any = null

export const LoginDialog = {
  show(): Promise<'success' | 'cancel'> {
    return new Promise((resolve, reject) => {
      if (vm) return // 已经弹出时不重复创建
      const container = document.createElement('div')

      vm = createVNode(LoginDialogComponent, {
        modelValue: true,
        // 监听弹窗关闭
        'onUpdate:modelValue': (val: boolean) => {
          if (!val) {
            render(null, container)
            vm = null
            reject('cancel') // 用户关闭弹窗就 reject
          }
        },
        // 内部登录成功时触发
        onLoginSuccess: () => {
          render(null, container)
          vm = null
          resolve('success')
        }
      })

      render(vm, container)
      document.body.appendChild(container)
    })
  }
}
