import { Controller, Post } from '../decorators'

@Controller('request')
class UploadAPI {
  // 选择图片
  @Post()
  upload (file) {
    const formData = new FormData()
    formData.append('multipartFiles', file)
    return formData
  }
}

export default new UploadAPI()
