import axios from 'axios'
import { ElMessage } from 'element-plus'
import { saveAs } from 'file-saver'
import { getToken } from '@/utils/auth'
import errorCode from '@/utils/errorCode'
import { blobValidate } from '@/utils/ruoyi'
import formModel from '@/store/modules/formModel'
const baseURL = import.meta.env.VITE_APP_BASE_API

export default {
  name(api, name, title) {
    const url = baseURL + api
    axios({
      method: 'post',
      url,
      responseType: 'blob',
      data: name,
      headers: { Authorization: 'Bearer ' + getToken() }
    }).then(async (res) => {

      const isLogin = await blobValidate(res.data)

      if (isLogin) {
        const blob = new Blob([res.data])

        // const result = res.headers['content-disposition'].replace(/[^=]*=/, '')
        const result = title + '结果.xlsx'
        this.saveAs(blob, result)
        formModel().quote = true
      } else {
        this.printErrMsg(res.data)
      }
      formModel().loading = false
    }).catch((error) => {
      console.log(error)
      ElMessage.error(error.message)
      formModel().loading = false
    })
  },
  resource(resource) {
    const url = baseURL + '/app/order/getOrderExport'
    axios({
      method: 'post',
      url,
      responseType: 'blob',
      data: data,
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
      method: 'post',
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
