import usePrintPluginStore from '@/store/modules/printPlugin'
import { DsWebSocketStatus } from '@qiyin/lib/websocket'
import clsx from 'clsx'
import { ElButton } from 'element-plus'
import { storeToRefs } from 'pinia'
import { defineComponent } from 'vue'

export default defineComponent(() => {
  const pluginStore = usePrintPluginStore()
  const { pluginStatusMap, printerMap } = storeToRefs(pluginStore)
  const styles = {
    [DsWebSocketStatus.CONNECTED]:
      'border border-solid border-green-600 text-green-600 bg-green-50',
    [DsWebSocketStatus.SOCKET_ERROR]:
      'border border-solid border-red-600 text-red-600 bg-red-50',
    [DsWebSocketStatus.CONNECT_ERROR]:
      'border border-solid border-red-600 text-red-600 bg-red-50',
    [DsWebSocketStatus.CONNECTING]:
      'border border-solid border-grey-600 text-grey-600 bg-grey-50',
    [DsWebSocketStatus.CLOSED]:
      'border border-solid border-grey-600 text-grey-600 bg-grey-50'
  }
  return () => {
    const entires = Array.from(pluginStatusMap.value.entries() as Map<any, keyof typeof DsWebSocketStatus.LABELS>)
    return (
      <div class="flex gap-x-2">
        {entires.map(([plugin, value]) => {
          return (
            <div
              class={clsx(
                'flex text-sm items-center h-[32px] px-3 gap-x-1',
                styles[value]
              )}
            >
              {value === DsWebSocketStatus.CONNECTING ||
              value === DsWebSocketStatus.CLOSED ? (
                <div
                  class="icon-[grommet-icons--connect]"
                  role="img"
                  aria-hidden="true"
                ></div>
              ) : value === DsWebSocketStatus.SOCKET_ERROR ||
                value === DsWebSocketStatus.CONNECT_ERROR ? (
                <div
                  class="icon-[topcoat--error]"
                  role="img"
                  aria-hidden="true"
                ></div>
              ) : (
                <div
                  class="icon-[pajamas--connected]"
                  role="img"
                  aria-hidden="true"
                ></div>
              )}
              <div>{plugin.pluginName}</div>

              {value === DsWebSocketStatus.CONNECTED ? (
                <ElButton
                  size="small"
                  link
                  type="success"
                  onClick={() => {
                    plugin.getPrinters()
                  }}
                >
                  {printerMap.value.get(plugin) ?? '选择打印机'}
                </ElButton>
              ) : (
                <div>{DsWebSocketStatus.LABELS[value]}</div>
              )}
              {(value === DsWebSocketStatus.SOCKET_ERROR ||
                value === DsWebSocketStatus.CONNECT_ERROR) && (
                <ElButton
                  size="small"
                  link
                  type="danger"
                  onClick={() => {
                    pluginStore.reconnect(plugin)
                  }}
                >
                  重新连接
                </ElButton>
              )}
            </div>
          )
        })}
      </div>
    )
  }
})
