import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'uni_quo')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "uni_quo",
  password: "FDM3665pfThGesJE"
})
