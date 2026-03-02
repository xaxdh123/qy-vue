/**
 * 图片处理工具类集合
 * 1.清除图片周围空白区域并裁剪透明区域
 * 2.给图片添加描边
 * 3.将图像文件转换为 WebP 格式并返回其 Base64 编码
 * 4.base64 转换为 blob
 * 5.blob 转换为 base64
 * 6.从URl里面获取 blob
 */
import ImageStroke from 'image-stroke'
import rotate from 'image-stroke/lib/method-rotate'
import Compressor from 'compressorjs'

const imageStroke = new ImageStroke()
imageStroke.use(rotate)

/**
 * 清除图片周围空白区域并裁剪透明区域
 * @param {string} imageSrc - 图片地址或Base64
 * @param {number} [threshold=200] - 色差
 * @param {number} [padding=20] - 裁剪后保留的空白距离
 * @return {Promise<string>} - 裁剪后的图片Base64
 */
export function ClearImgWhite(imageSrc, threshold = 200, padding = 20) {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.src = imageSrc

    img.onload = () => {
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d', { willReadFrequently: true })

      canvas.width = img.width
      canvas.height = img.height
      context.drawImage(img, 0, 0)

      const imageData = context.getImageData(0, 0, canvas.width, canvas.height)
      const data = imageData.data
      const width = imageData.width
      const height = imageData.height

      let n1 = height,
        n2 = 0,
        n3 = width,
        n4 = 0

      // 检查每个像素点
      for (let i = 0; i < height; i++) {
        for (let j = 0; j < width; j++) {
          const index = (i * width + j) * 4
          const r = data[index]
          const g = data[index + 1]
          const b = data[index + 2]
          const a = data[index + 3] // alpha 通道

          // 计算灰度值并检查透明度
          const gray = (r + g + b) / 3

          // 检查有效像素
          if (a > 0 && gray < threshold) {
            n1 = Math.min(n1, i)
            n2 = Math.max(n2, i)
            n3 = Math.min(n3, j)
            n4 = Math.max(n4, j)
          }
        }
      }

      // 确保裁剪区域有效
      if (n1 > n2 || n3 > n4) {
        resolve(canvas.toDataURL('image/png'))
        return
      }

      // 添加 padding 保留空白距离
      n1 = Math.max(n1 - padding, 0)
      n2 = Math.min(n2 + padding, height)
      n3 = Math.max(n3 - padding, 0)
      n4 = Math.min(n4 + padding, width)

      const croppedWidth = n4 - n3
      const croppedHeight = n2 - n1

      // 确保裁剪区域的宽高大于零
      if (croppedWidth <= 0 || croppedHeight <= 0) {
        resolve(canvas.toDataURL('image/png'))
        return
      }

      const croppedImageData = context.getImageData(
        n3,
        n1,
        croppedWidth,
        croppedHeight
      )
      canvas.width = croppedWidth
      canvas.height = croppedHeight
      context.putImageData(croppedImageData, 0, 0)

      const croppedImageUrl = canvas.toDataURL('image/png')
      resolve(croppedImageUrl)
    }

    img.onerror = (err) => {
      reject(`Image loading error: ${err}`)
    }
  })
}

/**
 * 给图片添加描边
 * @param {string} obj 输入的类型为Base64
 * @param {*} borderColor 颜色
 * @param {*} borderWidth 宽度
 * @returns
 */
export function strokeImage(obj, borderColor = 'red', borderWidth = 4) {
  return new Promise((resolve) => {
    const url = obj.originSrc

    // create image
    const image = new Image()
    image.onload = draw
    image.src = url
    image.crossOrigin = 'Anonymous'

    function draw() {
      const resultCanvas = imageStroke.make(image, {
        thickness: borderWidth,
        color: borderColor
      })
      resolve(resultCanvas.toDataURL())
    }
  })
}

/**
 * 将图像文件转换为 WebP 格式并返回其 Base64 编码
 * @param {File} inputFile - 输入图像文件对象
 * @returns {Promise<string>} - 返回转换后的图像的 Base64 编码
 */
export async function convertToWebP(inputFile) {
  return new Promise((resolve, reject) => {
    try {
      // 获取输入文件大小（以字节为单位）
      const fileSize = inputFile.size

      // 根据文件大小设置压缩质量
      let quality
      if (fileSize < 100 * 1024) {
        // 小于 100KB
        quality = 0.9 // 高质量
      } else if (fileSize < 500 * 1024) {
        // 小于 500KB
        quality = 0.7 // 中等质量
      } else {
        // 大于等于 500KB
        quality = 0.5 // 较低质量
      }

      new Compressor(inputFile, {
        quality: quality,
        success(result) {
          console.log('压缩成功:', result.size)
          const reader = new FileReader()
          reader.onloadend = () => {
            const base64Data = reader.result
            resolve(base64Data)
          }
          reader.readAsDataURL(result) // 将 Blob 读取为 Data URL 形式
        },
        error(err) {
          console.error('压缩失败:', err.message)
          reject(err)
        }
      })
    } catch (error) {
      console.error('转换失败:', error)
      reject(error)
    }
  })
}

/**
 * 将 base64 转换为 blob
 * @param {string} base64 - Base64 字符串
 * @param {string} type - Blob 类型
 * @returns {Blob}
 */
export function base64ToBlob(base64, type = 'application/octet-stream') {
  // 去除 Base64 前缀（如果存在）
  const byteCharacters = atob(base64.split(',')[1]) // 解码 Base64
  const byteNumbers = new Uint8Array(byteCharacters.length) // 创建 Uint8Array
  for (let i = 0; i < byteCharacters.length; i++) {
    byteNumbers[i] = byteCharacters.charCodeAt(i) // 获取每个字符的字符编码
  }
  return new Blob([byteNumbers], { type }) // 返回 Blob 对象
}

/**
 * 将 Blob 转换为 base64
 * @param {Blob} blob - Blob 对象
 * @returns {Promise<string>} - 返回一个 Promise，解析为 Base64 字符串
 */
export function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onloadend = () => {
      resolve(reader.result) // 读取结果为 Base64
    }
    reader.onerror = reject // 处理错误
    reader.readAsDataURL(blob) // 读取 Blob 为 Data URL
  })
}

/**
 * 从URl里面获取 blob
 * @param {*} blobUrl
 * @returns
 */
export async function fetchBlobFromBlobUrl(blobUrl) {
  try {
    // 使用 fetch 获取 Blob 对象
    const response = await fetch(blobUrl)

    // 确保响应是有效的
    if (!response.ok) {
      throw new Error('Network response was not ok')
    }

    // 获取 Blob 对象
    const blob = await response.blob()
    return blob
  } catch (error) {
    console.error('Error fetching blob:', error)
  }
}
