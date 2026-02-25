import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'quotation')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "quotation",
  password: "YMCfanjz5siYpz5C"
})
