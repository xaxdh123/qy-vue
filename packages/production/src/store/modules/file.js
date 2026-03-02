import { injectDeps } from '@qiyin/frame/store'
import dictStore from '@qiyin/frame/store/modules/dict'
import COS from 'cos-js-sdk-v5'
import { ElMessage } from 'element-plus'

export const TASK_STATUS = {
  READY: 'ready',
  UPLOADING: 'uploading',
  ERROR: 'error',
  CHANGED: 'changed',
  DONE: 'done',
  PAUSE: 'pause'
}

const cos = new COS({
  SecretId: 'AKID685wdAz20teOxcSIfEnKoHjFrebsKuPq',
  SecretKey: 'ueKsFPNG1fUgjcYM5d5MckgQ8pT4c7c3'
})

const useFileStore = defineStore('file', {
  state: () => ({
    uploadingFiles: [],
    setShowCounter: 1
  }),
  getters: {
    allSettled() {
      return this.uploadingFiles.every((i) => {
        return i.status === TASK_STATUS.ERROR || i.status === TASK_STATUS.DONE
      })
    }
  },
  actions: {
    checkFileChange() {
      function hashArrayBuffer(buffer) {
        const hashBuffer = crypto.subtle.digest('SHA-256', buffer)
        return hashBuffer.then((buffer) => {
          return Array.from(new Uint8Array(buffer))
            .map((byte) => byte.toString(16).padStart(2, '0'))
            .join('')
        })
      }
      const reader = new FileReader()
      reader.readAsArrayBuffer(this.$refs.fileInput.files[0]) // 读取最新的文件数据
      reader.onload = () => {
        const arrayBuffer = reader.result
        hashArrayBuffer(arrayBuffer).then((newHash) => {
          if (newHash !== this.fileHash) {
            console.log('文件已修改，重新上传...')
            this.fileHash = newHash // 更新哈希值
            this.uploadFile() // 自动重新上传文件
          }
        })
      }
    },

    uploadTypesettingFiles(file, displayName, Key, callback) {
      const _this = this
      _this.setShowCounter++
      let taskId
      const getTask = () =>
        _this.uploadingFiles.find((task) => task.taskId === taskId)

      cos.uploadFile(
        {
          Bucket: 'typeset-1324665643',
          Region: 'ap-nanjing',
          Key,
          Body: file,
          SliceSize: 1024 * 1024 * 5,
          onTaskReady(id) {
            taskId = id
            _this.uploadingFiles.push({
              displayName,
              Key,
              file,
              taskId,
              callback,
              status: TASK_STATUS.READY,
              percent: 0,
              total: 0,
              speed: 0,
              loaded: 0
            })
          },
          onTaskStart(params) {
            getTask().status = TASK_STATUS.UPLOADING
          },
          onProgress(progressData) {
            const task = getTask()
            task.percent = progressData.percent
            task.total = progressData.total
            task.speed = progressData.speed
            task.loaded = progressData.loaded
          }
        },
        (err, data) => {
          const task = getTask()
          if (err) {
            console.log(err, err.message)
            task.status = TASK_STATUS.ERROR
          } else {
            task.status = TASK_STATUS.DONE
            callback?.({
              Bucket: 'typeset-1324665643',
              Region: 'ap-nanjing'
            })
          }
        }
      )
    },
    pauseTask(taskId) {
      const task = this.uploadingFiles.find((task) => task.taskId === taskId)
      if (!task) return
      cos.pauseTask(taskId)
      task.status = TASK_STATUS.PAUSE
    },
    restartTask(taskId) {
      const task = this.uploadingFiles.find((task) => task.taskId === taskId)
      if (!task) return
      cos.restartTask(taskId)
      task.status = TASK_STATUS.UPLOADING
    },
    reupload(taskId) {
      const taskIndex = this.uploadingFiles.findIndex(
        (task) => task.taskId === taskId
      )
      if (!taskIndex <= -1) return

      const [task] = this.uploadingFiles.splice(taskIndex, 1)
      this.uploadTypesettingFiles(
        task.file,
        task.displayName,
        task.Key,
        task.callback
      )
    },
    readFile({ Region, Bucket, Key }, download = false) {
      return new Promise((resolve, reject) => {
        try {
          cos.getObjectUrl(
            {
              Bucket,
              Region,
              Key,
              Sign: true
            },
            function (err, data) {
              if (err) {
                resolve('')
                ElMessage.error(`${[Region, Bucket, Key].join('/')}`)
                return
              }
              var url = data.Url
              var viewUrl =
                url +
                (url.indexOf('?') > -1 ? '&' : '?') +
                `response-content-disposition=${
                  download ? 'attachment' : 'inline'
                }`

              resolve(viewUrl.replace('http://', 'https://'))
            }
          )
        } catch (err) {
          ElMessage.error(`${[Region, Bucket, Key].join('/')}`)
          resolve('')
        }
      })
    }
  }
})

export default useFileStore
