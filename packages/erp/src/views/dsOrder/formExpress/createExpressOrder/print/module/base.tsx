import DsWebSocket from '@qiyin/lib/websocket'
import QyDialog from '@qiyin/components/qyDialog/index.vue'
import { ElMessage, ElOption, ElSelect } from 'element-plus'
import { ref } from 'vue'
import mitt from 'mitt'
import { useCreateInstance } from '@qiyin/hooks'

export enum PrintType {
  PINDUODUO,
  CAINIAO
}

export enum PrinterStatus {
  PRINTING,
  IDLE,
  ERROR,
  UNKNOWN
}

const DEFAULT_PRINTER_KEY = 'defaultPrinter'

const websocketUrlMapping = {
  [PrintType.CAINIAO]: (import.meta as any).env.PROD
    ? 'wss://localhost:13529'
    : 'ws://192.168.22.166:13528',
  [PrintType.PINDUODUO]: 'ws://127.0.0.1:5000'
}

export abstract class BasePrint extends DsWebSocket {
  createInstance = useCreateInstance()
  /**
   * 当前选择的打印机名称
   */
  _printer: string
  /**
   * 存储在localStorage中的打印机的key
   */
  _storageKey: string
  /**
   * 打印超时时间
   */
  PRINT_RESULT_TIMEOUT = 5000

  private static _registry = new Map<any, any>();

  protected _printerStatus: PrinterStatus

  public static create<T extends typeof BasePrint>(this: T): InstanceType<T> {
    if (!BasePrint._registry.has(this)) {
      BasePrint._registry.set(this, new (this as any)());
    }

    return BasePrint._registry.get(this);
  }
  constructor(printType: PrintType) {
    super({
      url: websocketUrlMapping[printType],
      keepAlive: 5000,
      //@ts-ignore
      onMessage: (...args) => this.receiveMessage(...args),
      //@ts-ignore
      onMessageError: (e) => {
        console.log('onMessageError', e)
      }
    })
    this._storageKey = `${DEFAULT_PRINTER_KEY}_${printType}`
    this._printer = localStorage.getItem(this._storageKey)
  }

  get printer() {
    return this._printer
  }

  set printer(p) {
    this._printer = p
    this._emit('printer-change')
  }

  getUUID(len, radix) {
    var chars =
      '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz'.split('')
    var uuid = [],
      i
    radix = radix || chars.length
    if (len) {
      for (i = 0; i < len; i++) uuid[i] = chars[0 | (Math.random() * radix)]
    } else {
      var r
      uuid[8] = uuid[13] = uuid[18] = uuid[23] = '-'
      uuid[14] = '4'
      for (i = 0; i < 36; i++) {
        if (!uuid[i]) {
          r = 0 | (Math.random() * 16)
          uuid[i] = chars[i == 19 ? (r & 0x3) | 0x8 : r]
        }
      }
    }
    return uuid.join('')
  }

  selectPrinter(printerList: any[]) {
    const printer = ref(this.printer)
    this.createInstance((destroy) => {
      return (
        <QyDialog
          //@ts-ignore
          width="500px"
          title="选择打印设备"
          onConfirm={() => {
            this.printer = printer.value
            localStorage.setItem(this._storageKey, printer.value)
            ElMessage.success('已设置打印机: ' + printer.value)
            destroy()
          }}
          onCancel={() => destroy()}
        >
          <div class="flex items-center">
            <span class="whitespace-nowrap mr-2">请选择打印设备:</span>
            <ElSelect v-model={printer.value}>
              {printerList.map((printer) => {
                return (
                  <ElOption
                    label={printer.name}
                    value={printer.name}
                  ></ElOption>
                )
              })}
            </ElSelect>
          </div>
        </QyDialog>
      )
    })
  }

  abstract get pluginName(): string

  abstract receiveMessage(...args: any): void

  abstract getPrinters(): void

  abstract print(data: any, template: string): void
}
