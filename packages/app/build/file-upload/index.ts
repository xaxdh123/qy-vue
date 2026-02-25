import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'app')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "app",
  password: "EGaFGmbBdbXh6n43"
})
