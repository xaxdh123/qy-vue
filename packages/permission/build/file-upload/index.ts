import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'permission')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "permission",
  password: "LdKGStdRnx2EtEpA"
})