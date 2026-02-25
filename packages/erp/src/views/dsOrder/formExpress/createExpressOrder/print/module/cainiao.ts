import { BasePrint, PrinterStatus, PrintType } from './base'

export class CainiaoPrint extends BasePrint {
  private constructor() {
    super(PrintType.CAINIAO)
  }

  get pluginName() {
    return '菜鸟打印组件'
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
    } else if (msg.cmd === 'notifyTaskResult') {
      this._ee.emit('notifyTaskResult', msg.requestID)
    }
  }

  print(data: any[], template: string): Promise<void> {
    const requestID = this.getUUID(10, 12)
    this.send(
      JSON.stringify({
        cmd: 'print',
        requestID: requestID,
        version: '1.0',
        task: {
          taskID: this.getUUID(8, 10),
          preview: false,
          printer: this.printer,
          previewType: 'pdf',
          firstDocumentNumber: 1,
          totalDocumentCount: data.length,
          documents: data.map((item) => {
            return {
              documentID: item.waybillCode,
              contents: [
                {
                  encryptedData: item.encryptedData,
                  signature: item.signature,
                  templateURL: item.templateURL + '?t=' + new Date().getTime(),
                  ver: 'waybill_print_secret_version_1',
                  data: {}
                },
                {
                  data: {
                    ...item.order
                  },
                  templateURL: `${template}?t=` + new Date().getTime()
                }
              ]
            }
          })
        }
      })
    )
    this._printerStatus = PrinterStatus.PRINTING

    return new Promise((resolve, reject) => {
      setTimeout(() => reject(new Error()), this.PRINT_RESULT_TIMEOUT)

      this._ee.on('notifyTaskResult', (id) => {
        if (id === requestID) {
          this._printerStatus = PrinterStatus.IDLE
          resolve()
        }
      })
    })
  }
}
