import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'erp')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "erp",
  password: "wnZ5LXWn3rdCh4xn"
})
