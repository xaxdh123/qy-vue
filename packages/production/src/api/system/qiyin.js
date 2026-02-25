import { Controller, Post, Get } from '../decorators'

@Controller('request')
class Qiyin {
  @Post()
  upload (file) {
    const formData = new FormData()
    formData.append('multipartFiles', file)
    return formData
  }

  @Post()
  uploadByFileServer (file) {
    const formData = new FormData()
    formData.append('multipartFile', file)
    return formData
  }

  @Post()
  uploadAndOcr (file) {
    const formData = new FormData()
    formData.append('file', file)
    return formData
  }
}

export default new Qiyin()
