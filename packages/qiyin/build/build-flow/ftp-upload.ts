import * as ftp from 'basic-ftp'
import clc from 'cli-color'
import path from 'path'

type Config = {
  user: string
  password: string
}
async function uploadFile(path, config:Config) {
  const client = new ftp.Client();

  try {
    // 连接FTP服务器
    // await client.access({
    //   host: "admin.qiyinqy.com",
    //   port: 33321,
    //   user: config.user,
    //   password: config.password,
    //   secure: false // 如果FTP服务器支持TLS/SSL，请设置为true
    // });
    // // 上传文件
    // await client.uploadFrom(path, "index.html");

    // console.log(clc.greenBright("文件上传FTP qiyinqy.com服务器成功"));


     await client.access({
      host: "admin.qiyinbz.com",
      port: 33321,
      user: config.user,
      password: config.password,
      secure: false // 如果FTP服务器支持TLS/SSL，请设置为true
    });
    // 上传文件
    await client.uploadFrom(path, "index.html");

    console.log(clc.greenBright("文件上传FTP qy.zj.cn服务器成功"));
  } catch (error) {
    console.error("Error:", error);
  } finally {
    // 关闭连接
    client.close();
  }
}

export default uploadFile
