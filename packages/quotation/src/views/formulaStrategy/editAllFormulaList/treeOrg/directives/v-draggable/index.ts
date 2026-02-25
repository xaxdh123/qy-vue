import { ElMessage } from 'element-plus'
import Sortable from 'sortablejs'
import { nextTick } from 'vue'

export default {
  mounted(el: HTMLElement, binding: any) {
    const userOptions = binding.value || {}

    // console.log('el', el)
    const groupId =
      userOptions.groupId || el.getAttribute('data-group') || el.id

    if (!groupId) {
      console.warn(
        'v-sortable 容器必须设置 groupId、data-group 或 id 作为分组标识'
      )
      return
    }

    // 合并配置
    const finalOptions = {
      group: {
        name: groupId, // 当前容器所属 group
        pull: true, // 允许拖出
        put: true // 允许放入
      },
      animation: 150,
      ...userOptions.options
    }

    // 统一事件封装，便于调试
    const events = [
      'onChoose',
      'onUnchoose',
      'onStart',
      'onEnd',
      'onAdd',
      'onUpdate',
      'onSort',
      'onRemove',
      'onFilter',
      'onMove',
      'onClone',
      'onChange'
    ]

    events.forEach((eventName) => {
      const userHandler = finalOptions[eventName]
      finalOptions[eventName] = function (evt: any) {
        if (eventName === 'onEnd') {
          nextTick(() => {
            if (typeof userHandler === 'function') {
              userHandler(evt)
              // console.log('[onEnd]触发', evt)
            }
          })
        } else {
          if (typeof userHandler === 'function') {
            userHandler(evt)
          }
        }
      }
    })

    finalOptions.onAdd = function (evt) {
      const target = evt.from // 拖拽目标
      if (!target || !target.parentNode) {
        ElMessage.warning('目标节点无效，无法插入')
        return
      }
      // 继续处理插入逻辑
    }

    // 实例化 Sortable
    new Sortable(el, finalOptions)
  }
}
