import axios from 'axios'
import { ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { blobValidate } from '@/utils/ruoyi'
import * as XLSX from 'xlsx'
import { request } from '@qiyin/utils'

const baseURL = import.meta.env.VITE_APP_BASE_API

function readExcelBlobToJson(blob) {
  return blobToArrayBuffer(blob).then((arrayBuffer) => {
      const workbook = XLSX.read(arrayBuffer, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0]; // 获取第一个工作表的名称
      const worksheet = workbook.Sheets[firstSheetName];
      const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }); // header: 1 表示第一行作为表头
      return data;
  });
}
function blobToArrayBuffer(blob) {
    return new Promise((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            resolve(e.target.result);
        };
        reader.readAsArrayBuffer(blob);
    });
}
export default {
  // 非自适应表格导出
  Excel(tableName) {
    /* generate workbook object from table */
    var wb = XLSX.utils.table_to_book(document.querySelector(`#${tableName}`))
    /* get binary string as output */
    var wbout = XLSX.write(wb, {
      bookType: 'xlsx',
      bookSST: true,
      type: 'array'
    })
    try {
      this.saveAs(
        new Blob([wbout], { type: 'application/octet-stream' }),
        '价格单.xlsx'
      )
    } catch (e) {
      if (typeof console !== 'undefined') console.log(e, wbout)
    }
    return wbout
  },
  jsonData(url1, data, name, method, cb, errCb) {
    
    return new Promise((resolve) => {
      //readExcelBlobToJson
      const url = url1.indexOf('http') === 0 ? url1 : baseURL + url1
      axios({
        method: method,
        url,
        responseType: 'blob',
        ...data,
        headers: { Authorization: 'Bearer ' + getToken() }
      }).then(async (res) => {
        console.log(res)
        const isLogin = await blobValidate(res.data)
        console.log(isLogin)
        if (isLogin) {
          let json = await readExcelBlobToJson(res.data)
          cb?.(json)
          resolve(json);
        } else {
          errCb?.()
          this.printErrMsg(res.data)
        }
      }).catch(err => {
        errCb?.(err)
      })

    });
  },
  nameSave(url1, data, name, method, cb, errCb) {
    const url = url1.indexOf('http') === 0 ? url1 : baseURL + url1
    request({
      method: method,
      url,
      responseType: 'blob',
      ...data
    })
      .then(async (res) => {
        console.log(res)
        const isLogin = await blobValidate(res)
        if (isLogin) {
          const blob = new Blob([res])
          // const result = res.headers['content-disposition'].replace(/[^=]*=/, '')

          this.saveAs(blob, name)
          cb?.()
        } else {
          errCb?.()
          this.printErrMsg(res)
        }
      })
      .catch((err) => {
        errCb?.(err)
      })
  },
  name(name, isDelete = true) {
    const url =
      baseURL +
      '/common/download?fileName=' +
      encodeURI(name) +
      '&delete=' +
      isDelete
    axios({
      method: 'get',
      url,
      responseType: 'blob',
      headers: { Authorization: 'Bearer ' + getToken() }
    }).then(async (res) => {
      const isLogin = await blobValidate(res.data)
      if (isLogin) {
        const blob = new Blob([res.data])
        this.saveAs(blob, decodeURI(res.headers['download-filename']))
      } else {
        this.printErrMsg(res.data)
      }
    })
  },
  resource(resource) {
    const url =
      baseURL + '/common/download/resource?resource=' + encodeURI(resource)
    axios({
      method: 'get',
      url,
      responseType: 'blob',
      headers: { Authorization: 'Bearer ' + getToken() }
    }).then(async (res) => {
      const isLogin = await blobValidate(res.data)
      if (isLogin) {
        const blob = new Blob([res.data])
        this.saveAs(blob, decodeURI(res.headers['download-filename']))
      } else {
        this.printErrMsg(res.data)
      }
    })
  },
  zip(url, name) {
    const url1 = baseURL + url
    axios({
      method: 'get',
      url1,
      responseType: 'blob',
      headers: { Authorization: 'Bearer ' + getToken() }
    }).then(async (res) => {
      const isLogin = await blobValidate(res.data)
      if (isLogin) {
        const blob = new Blob([res.data], { type: 'application/zip' })
        this.saveAs(blob, name)
      } else {
        this.printErrMsg(res.data)
      }
    })
  },
  saveAs(text, name, opts) {
    saveAs(text, name, opts)
  },
  async printErrMsg(data) {
    const resText = await data.text()
    const rspObj = JSON.parse(resText)
    const errMsg = errorCode[rspObj.code] || rspObj.msg || errorCode.default
    ElMessage.error(errMsg)
  }
}
