/**
 * AI抠图API
 * @param {Blob} inputImagePath 输入图片
 * @param {string} model_name 模型名称
 * @param {boolean} mask_only 是否只返回蒙版
 * @param {boolean} contours_only 是否只返回轮廓
 * @param {boolean} return_contours_with_img 是否返回轮廓和图像
 * @returns
 */
import { base64ToBlob, blobToBase64 } from '@/utils/draw2d/ImageUtils.js'
import { startLoadingTask, stopLoadingTask } from '@/utils/draw2d/Emitter.js'
import { ElMessage } from 'element-plus'

async function CutImgApi(inputImagePath) {
  const url = 'http://127.0.0.1:8052/rmbg'
  const formData = new FormData()
  const inputImage = await base64ToBlob(inputImagePath)
  formData.append('input_image', new File([inputImage], 'test.png'))
  formData.append('threshold', 0.5)
  formData.append('model', 'RMBG2')
  formData.append('mask_only', false)
  formData.append('contours_only', false)
  formData.append('return_contours_with_img', false)
  const response = await fetch(url, {
    method: 'POST',
    body: formData
  })

  const result = await response.blob()
  return result
}

/**
 * AI抠图
 * 获取画布中当前选中的图片进行AI抠图
 * @param {fabric.Canvas} fabricCanvas
 */
const cutImg = async (fabricCanvas) => {
  if (!fabricCanvas) {
    return
  }

  const activeObj = fabricCanvas.getActiveObject()

  if (!activeObj || (activeObj._objects && activeObj._objects.length > 1)) {
    return
  }

  try {
    startLoadingTask()

    activeObj.dirty = true
    const cutImg = activeObj.getSrc()

    // 获取处理过的图像
    const res = await CutImgApi(cutImg)

    // 将 Blob 图像转换为 Base64
    const resImage = await blobToBase64(res)

    // 更新源图像
    activeObj.setSrc(resImage)
    activeObj.originSrc = resImage

    setTimeout(() => {
      fabricCanvas.requestRenderAll()
      stopLoadingTask()
    }, 20)
  } catch (error) {
    ElMessage.error('AI抠图失败', error)
    stopLoadingTask()
  }
}

export { CutImgApi, cutImg }
