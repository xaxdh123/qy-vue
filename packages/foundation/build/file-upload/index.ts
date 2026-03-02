import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'foundation')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "foundation",
  password: "i5k2d3KyMC6Fd7GL"
})
