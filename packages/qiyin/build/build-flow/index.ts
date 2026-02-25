import COS from 'cos-nodejs-sdk-v5'
import fs from 'fs'
import path from 'path'
import { to } from 'await-to-js'
import clc from 'cli-color'

const SecretId = 'AKID685wdAz20teOxcSIfEnKoHjFrebsKuPq'
const SecretKey = 'ueKsFPNG1fUgjcYM5d5MckgQ8pT4c7c3'

const Bucket = 'vue-1324665643'
const Region = 'ap-shanghai'

const cos = new COS({
  SecretId,
  SecretKey,
})

const formatPath = path => path.replace(/[\\]/g, "/")

const uploadFileSync = (params) => {
  return new Promise((resolve, reject) => {
    cos.uploadFile(params, (err, data) => {
      if (err) reject(err)
      else resolve(data)
    })
  })
}

async function upload(filePath, base) {
  if (fs.lstatSync(filePath).isDirectory()) {
    const files = await fs.readdirSync(filePath)
    for (const file of files) {
      await upload(`${filePath}/${file}`, base)
    }
  } else {
    const currentPath = formatPath(filePath.match(/dist[\/\\](.*)/)[1])
    const [err, res] = await to(
      uploadFileSync({
        Bucket,
        Region,
        Key: base + '/' + currentPath,
        FilePath: formatPath(path.resolve(filePath))
      })
    )
    if (!err) {
      console.log(`上传${clc.greenBright(currentPath)}成功`)
    } else {
      console.log(clc.red(err))
    }
  }
}

function startUpload(filePath, base) {
  cos.getBucket(
    {
      Bucket,
      Region
    },
    (err, data) => {
      cos.deleteMultipleObject(
        {
          Bucket,
          Region,
          Objects: data.Contents.filter(item => item.Key.startsWith(`${base}/`)).map((i) => ({ Key: i.Key }))
        },
        async (dErr, dData) => {
          console.log(clc.red('清空成功'))
          await upload(filePath, base)
          console.log(clc.bgGreen('全部静态资源上传成功'))
        }
      )
    }
  )
}

export default startUpload
