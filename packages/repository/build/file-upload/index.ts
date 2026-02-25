import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'repository')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "repository",
  password: "EYzFniye74xjr64C"
})
