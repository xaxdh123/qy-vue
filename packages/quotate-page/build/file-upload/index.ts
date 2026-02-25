import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'quotatePage')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "quotatePage",
  password: "nPY7TYrhJtm7YrDp"
})
