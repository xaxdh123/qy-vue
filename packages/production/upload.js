import COS from 'cos-nodejs-sdk-v5'
import fs from 'fs'
import path from 'path'

const SecretId = 'AKID8Jh1LdnpqokhVN6nLiw20qayYAseO5e7'
const SecretKey = 'eIm2DHQQEybDkM0cCdv8iElGcxJZbOJ9'

const Bucket = 'vue-1314921283'
const Region = 'ap-shanghai'

;(async () => {
  const cos = new COS({
    SecretId,
    SecretKey
  });

  async function upload(filePath) {
    if (fs.lstatSync(filePath).isDirectory()) {
      const files = await fs.readdirSync(filePath);
      for (const file of files) {
        await upload(`${filePath}/${file}`);
      }
    } else {
      console.log(filePath, filePath.replace('dist/', ''))
      cos.uploadFile(
        {
          Bucket,
          Region,
          Key: filePath.replace('dist/', ''),
          FilePath: filePath
        },
        (err, data) => {
          console.log(err || `上传${filePath}成功`);
        }
      );
    }
  }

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
          Objects: data.Contents.map(i => ({ Key: i.Key }))
        },
        async (dErr, dData) => {
          console.log('清空成功');
          await upload('dist');
        }
      );
    }
  );
})();