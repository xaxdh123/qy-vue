import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'production')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "production",
  password: "DddRp6th3ksPXrPE"
})
