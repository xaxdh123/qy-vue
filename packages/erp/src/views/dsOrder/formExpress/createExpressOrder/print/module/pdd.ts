import { BasePrint, PrinterStatus, PrintType } from './base'

export class PinduoduoPrint extends BasePrint {
  private constructor() {
    super(PrintType.PINDUODUO)
  }

  get pluginName() {
    return '拼多多打印组件'
  }

  private _getRequestObject(cmd) {
    var request = {} as Record<string, any>
    request.requestID = this.getUUID(8, 16)
    request.version = '1.0'
    request.cmd = cmd
    return request
  }

  getPrinters() {
    const request = this._getRequestObject('getPrinters')
    this.send(request)
  }

  receiveMessage(e): void {
    const msg = JSON.parse(e)

    if (msg.cmd === 'getPrinters') {
      this.selectPrinter(msg.printers)
    } else if (msg.cmd === 'print') {
      this._ee.emit('PrintResultNotify', msg.taskID)
    }
  }

  print(data: any[], template: string): Promise<void> {
    const requestID = this.getUUID(10, 12)
    const taskID = this.getUUID(8, 10)
    this.send(
      JSON.stringify({
        cmd: 'print',
        requestID: requestID,
        version: '1.0',
        task: {
          taskID,
          preview: false,
          printer: this.printer,
          previewType: 'image',
          firstDocumentNumber: 1,
          totalDocumentCount: data.length,
          documents: data.map((item) => {
            return {
              documentID: item.waybillCode,
              contents: [
                {
                  encryptedData: item.encryptedData,
                  signature: item.signature,
                  templateURL: item.templateURL,
                  ver: 'waybill_print_secret_version_1',
                  data: {}
                },
                {
                  data: {
                    ...item.order
                  },
                  templateURL: template
                }
              ]
            }
          })
        }
      })
    )
    this._printerStatus = PrinterStatus.PRINTING

    return new Promise((resolve, reject) => {
      setTimeout(() => reject(new Error('打印超时')), this.PRINT_RESULT_TIMEOUT)

      this._ee.on('PrintResultNotify', (id) => {
        if (id === taskID) {
          this._printerStatus = PrinterStatus.IDLE
          resolve()
        }
      })
    })
  }
}
