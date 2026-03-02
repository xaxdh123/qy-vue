import cosUpload from '@qiyin/build/build-flow/index'
import ftpUpload from '@qiyin/build/build-flow/ftp-upload'
import path from 'path'

cosUpload(path.resolve("./dist"), 'resource')
ftpUpload(path.resolve("./dist/index.html"), {
  user: "resource",
  password: "8WjJ2zyeYpcaNkfk"
})
