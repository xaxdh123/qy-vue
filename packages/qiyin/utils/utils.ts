import Compressor from 'compressorjs'

/**
 * 图片压缩
 */
export function compressImage(
  file,
  options: Compressor.Options = {},
  sizeImage = 500
) {
  var targetSize = sizeImage * 1024 // 500KB
  var quality = 1.0
  return new Promise((resolve, reject) => {
    function compress(file, quality) {
      new Compressor(file, {
        quality: quality,
        convertSize: sizeImage * 100,
        ...options,
        // 其他参数...
        success(result) {
          if (result.size > targetSize) {
            // 继续递归压缩，降低quality
            compress(result, quality - 0.5)
          } else {
            // 处理压缩后的图片
            resolve(result)
          }
        },
        error(err) {
          // 处理压缩失败的情况
          console.error(err.message)
        }
      })
    }
    compress(file, quality)
  })
}

export async function copy(text: string | number, useNavigator = false) {
  const textarea = document.createElement('textarea')
  textarea.value = text + ''
  document.body.appendChild(textarea)
  textarea.select()

  try {
    if (useNavigator) {
      await navigator.clipboard.writeText(text + '')
    } else {
      const successful = document.execCommand('copy')
    }
  } catch (err) {
    console.error('复制失败', err)
  } finally {
    document.body.removeChild(textarea)
  }
}
