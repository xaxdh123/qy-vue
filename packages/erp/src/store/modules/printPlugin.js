import defaultSettings from '@/settings'
import { injectDeps } from '@qiyin/frame/store'
import settingsStore from '@qiyin/frame/store/modules/settings'
import {
  CainiaoPrint,
  PinduoduoPrint
} from '@/views/dsOrder/formExpress/createExpressOrder/print/module'
import { DsWebSocketStatus } from '@qiyin/lib/websocket'
import { h } from 'vue'

const usePrintPluginStore = defineStore('printPlugin', {
  state: () => ({
    pluginStatusMap: new Map(),
    printerMap: new Map()
  }),
  actions: {
    _getInitPlugins() {
      const plugins = [new CainiaoPrint(), new PinduoduoPrint()]
      const cachePlugins = Array.from(this.pluginStatusMap.keys()).map(
        (plugin) => plugin.pluginName
      )
      const initPlugins = plugins.filter(
        (plugin) => !cachePlugins.includes(plugin.pluginName)
      )
      return initPlugins
    },
    _createPlugins() {
      const plugins = [CainiaoPrint, PinduoduoPrint].map(plugin => plugin.create())
      return plugins
    },
    connect() {
      const status = Object.keys(DsWebSocketStatus.LABELS)
      const plugins = this._createPlugins()
      plugins.forEach((plugin) => {
        if(this.pluginStatusMap.has(plugin)) return
        this.pluginStatusMap.set(plugin, DsWebSocketStatus.CONNECTING)
        this.printerMap.set(plugin, plugin.printer)
        status.forEach((s) => {
          plugin.addEventListener(s, () => {
            this.pluginStatusMap.set(plugin, s)
          })
        })
        plugin.addEventListener('printer-change', () => {
          this.printerMap.set(plugin, plugin.printer)
        })
        plugin.connect().catch((err) => {
        })
      })
    },
    reconnect(plugin) {
      plugin.connect().catch((err) => {
      })
    }
  }
})

export default usePrintPluginStore
